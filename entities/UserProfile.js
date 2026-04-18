module.exports = {
  "name": "UserProfile",
  "type": "object",
  "properties": {
    "display_name": {
      "type": "string",
      "description": "Nom affich\u00e9"
    },
    "bio": {
      "type": "string",
      "description": "Biographie"
    },
    "city": {
      "type": "string",
      "description": "Ville"
    },
    "avatar_url": {
      "type": "string",
      "description": "URL avatar"
    },
    "total_kp": {
      "type": "number",
      "default": 0
    },
    "current_streak": {
      "type": "number",
      "default": 0
    },
    "books_read": {
      "type": "number",
      "default": 0
    },
    "podcasts_listened": {
      "type": "number",
      "default": 0
    },
    "level": {
      "type": "string",
      "default": "Curieux \ud83d\udd0d"
    },
    "is_public": {
      "type": "boolean",
      "default": true
    }
  },
  "required": [
    "display_name"
  ]
};