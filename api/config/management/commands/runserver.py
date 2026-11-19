import os

from django.contrib.staticfiles.management.commands.runserver import Command as StaticfilesCommand


class Command(StaticfilesCommand):
    default_port = os.getenv("PORT", "8072")
