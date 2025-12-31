"""
Token management service.
"""

from django.db import transaction
from ..models import TokenPool, AppConfig
import logging

logger = logging.getLogger(__name__)


class TokenService:
    """Service for managing user tokens."""
    
    @staticmethod
    def get_or_create_pool(user):
        """
        Get or create token pool for a user.
        
        Args:
            user: User instance
        
        Returns:
            TokenPool instance
        """
        pool, created = TokenPool.objects.get_or_create(
            user=user,
            defaults={
                'current_tokens': AppConfig.get_solo().max_tokens_per_user,
                'max_tokens': AppConfig.get_solo().max_tokens_per_user,
            }
        )
        
        if created:
            logger.info(f"Created token pool for user {user.id}")
        
        return pool
    
    @staticmethod
    def get_balance(user):
        """
        Get current token balance for a user (after refilling).
        
        Args:
            user: User instance
        
        Returns:
            Integer token count
        """
        pool = TokenService.get_or_create_pool(user)
        pool.refill_tokens()  # Always refill before returning balance
        return pool.current_tokens
    
    @staticmethod
    @transaction.atomic
    def spend_tokens(user, amount):
        """
        Attempt to spend tokens.
        
        Args:
            user: User instance
            amount: Number of tokens to spend
        
        Returns:
            Boolean indicating success
        """
        pool = TokenService.get_or_create_pool(user)
        success = pool.spend_tokens(amount)
        
        if success:
            logger.info(f"User {user.id} spent {amount} token(s). Remaining: {pool.current_tokens}")
        else:
            logger.warning(f"User {user.id} failed to spend {amount} token(s). Current: {pool.current_tokens}")
        
        return success
    
    @staticmethod
    @transaction.atomic
    def refund_tokens(user, amount):
        """
        Refund tokens to a user.
        
        Args:
            user: User instance
            amount: Number of tokens to refund
        """
        pool = TokenService.get_or_create_pool(user)
        pool.add_tokens(amount)
        logger.info(f"Refunded {amount} token(s) to user {user.id}. New balance: {pool.current_tokens}")
    
    @staticmethod
    def can_afford(user, amount):
        """
        Check if user can afford a certain amount of tokens.
        
        Args:
            user: User instance
            amount: Number of tokens to check
        
        Returns:
            Boolean indicating if user has enough tokens
        """
        balance = TokenService.get_balance(user)
        return balance >= amount

