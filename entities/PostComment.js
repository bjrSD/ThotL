module.exports = {
  "name": "PostComment",
  "type": "object",
  "properties": {
    "post_id": {
      "type": "string",
      "description": "ID du post"
    },
    "text": {
      "type": "string",
      "description": "Contenu du commentaire"
    }
  },
  "required": [
    "post_id",
    "text"
  ]
};