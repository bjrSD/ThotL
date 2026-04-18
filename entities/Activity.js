module.exports = {
  "name": "Activity",
  "type": "object",
  "properties": {
    "content_id": {
      "type": "string",
      "description": "ID du contenu associ\u00e9"
    },
    "content_title": {
      "type": "string",
      "description": "Titre du contenu"
    },
    "content_type": {
      "type": "string",
      "enum": [
        "book",
        "podcast",
        "video",
        "article"
      ]
    },
    "action": {
      "type": "string",
      "enum": [
        "started",
        "progress",
        "completed",
        "badge_earned",
        "streak_milestone",
        "challenge_joined"
      ],
      "description": "Type d'action"
    },
    "details": {
      "type": "string",
      "description": "D\u00e9tails de l'activit\u00e9"
    },
    "kp_earned": {
      "type": "number",
      "default": 0
    },
    "is_public": {
      "type": "boolean",
      "default": true
    }
  },
  "required": [
    "action"
  ]
};