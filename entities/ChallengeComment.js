module.exports = {
  "name": "ChallengeComment",
  "type": "object",
  "properties": {
    "challenge_id": {
      "type": "string",
      "description": "ID du challenge"
    },
    "user_challenge_id": {
      "type": "string",
      "description": "ID du UserChallenge"
    },
    "text": {
      "type": "string",
      "description": "Commentaire"
    }
  },
  "required": [
    "challenge_id",
    "text"
  ]
};