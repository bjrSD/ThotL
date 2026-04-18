module.exports = {
  "name": "Challenge",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Nom du challenge"
    },
    "description": {
      "type": "string",
      "description": "Description du challenge"
    },
    "type": {
      "type": "string",
      "enum": [
        "reading",
        "podcast",
        "video",
        "mixed",
        "streak"
      ],
      "description": "Type de challenge"
    },
    "goal_value": {
      "type": "number",
      "description": "Objectif \u00e0 atteindre"
    },
    "goal_unit": {
      "type": "string",
      "enum": [
        "books",
        "episodes",
        "pages",
        "hours",
        "days",
        "contents"
      ],
      "description": "Unit\u00e9 de l'objectif"
    },
    "duration_days": {
      "type": "number",
      "description": "Dur\u00e9e en jours"
    },
    "kp_reward": {
      "type": "number",
      "description": "R\u00e9compense en KP"
    },
    "icon": {
      "type": "string",
      "description": "Emoji ou ic\u00f4ne"
    },
    "participants_count": {
      "type": "number",
      "default": 0,
      "description": "Nombre de participants"
    },
    "is_active": {
      "type": "boolean",
      "default": true
    }
  },
  "required": [
    "title",
    "goal_value",
    "duration_days"
  ]
};