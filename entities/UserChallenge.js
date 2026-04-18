module.exports = {
  "name": "UserChallenge",
  "type": "object",
  "properties": {
    "challenge_id": {
      "type": "string",
      "description": "ID du challenge"
    },
    "progress": {
      "type": "number",
      "default": 0,
      "description": "Progression actuelle"
    },
    "start_date": {
      "type": "string",
      "format": "date"
    },
    "is_completed": {
      "type": "boolean",
      "default": false
    }
  },
  "required": [
    "challenge_id"
  ]
};