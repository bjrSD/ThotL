module.exports = {
  "name": "Duel",
  "type": "object",
  "properties": {
    "challenger_email": {
      "type": "string"
    },
    "opponent_email": {
      "type": "string"
    },
    "challenger_kp": {
      "type": "number",
      "default": 0
    },
    "opponent_kp": {
      "type": "number",
      "default": 0
    },
    "duration_days": {
      "type": "number",
      "default": 7
    },
    "start_date": {
      "type": "string",
      "format": "date"
    },
    "end_date": {
      "type": "string",
      "format": "date"
    },
    "status": {
      "type": "string",
      "enum": [
        "pending",
        "active",
        "completed"
      ],
      "default": "pending"
    },
    "winner_email": {
      "type": "string"
    }
  },
  "required": [
    "opponent_email"
  ]
};