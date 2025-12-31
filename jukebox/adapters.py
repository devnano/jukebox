"""
Custom adapters for django-allauth.
"""

from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from .models import TokenPool, AppConfig


class CustomSocialAccountAdapter(DefaultSocialAccountAdapter):
    """
    Custom social account adapter to handle user creation and profile updates.
    """
    
    def pre_social_login(self, request, sociallogin):
        """
        Invoked just after a user successfully authenticates via a social provider,
        but before the login is actually processed.
        """
        pass
    
    def populate_user(self, request, sociallogin, data):
        """
        Populate user instance with data from social provider.
        """
        user = super().populate_user(request, sociallogin, data)
        
        # Get extra data from Google
        extra_data = sociallogin.account.extra_data
        
        # Set display name
        user.display_name = extra_data.get('name', '') or data.get('name', '')
        
        # Set avatar URL
        user.avatar_url = extra_data.get('picture', '')
        
        # Set Google ID
        user.google_id = extra_data.get('sub', '') or extra_data.get('id', '')
        
        return user
    
    def save_user(self, request, sociallogin, form=None):
        """
        Save the user and create associated records.
        """
        user = super().save_user(request, sociallogin, form)
        
        # Create token pool for new user
        if not hasattr(user, 'token_pool'):
            config = AppConfig.get_solo()
            TokenPool.objects.create(
                user=user,
                current_tokens=config.max_tokens_per_user,
                max_tokens=config.max_tokens_per_user
            )
        
        return user

