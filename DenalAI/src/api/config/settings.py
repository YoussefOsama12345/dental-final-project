from src.config.settings import Settings as GlobalSettings

class APISettings:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(APISettings, cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.global_settings = GlobalSettings.get_instance()

        self.PROJECT_NAME = "Oral Disease Detection API"
        self.VERSION = "1.0.0"
        self.DESCRIPTION = "API for classifying oral diseases from images using ResNet50V2."
        self.API_PREFIX = "/api/v1"

        self.CORS_ORIGINS = ["*"]
        self.CORS_ALLOW_CREDENTIALS = True
        self.CORS_ALLOW_METHODS = ["*"]
        self.CORS_ALLOW_HEADERS = ["*"]

        self.PREDICT_RATE_LIMIT = "5/minute"
        
        self.HOST = "0.0.0.0"
        self.PORT = 8000
        self.RELOAD = True

    @classmethod
    def get_instance(cls):
        return cls()
