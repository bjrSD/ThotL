module.exports = {
  "name": "Post",
  "type": "object",
  "properties": {
    "content": {
      "type": "string",
      "description": "Contenu du post"
    },
    "type": {
      "type": "string",
      "enum": [
        "update",
        "quote",
        "review",
        "milestone",
        "question"
      ],
      "default": "update",
      "description": "Type de post"
    },
    "content_ref_id": {
      "type": "string",
      "description": "ID du contenu r\u00e9f\u00e9renc\u00e9 (livre, podcast...)"
    },
    "content_ref_title": {
      "type": "string",
      "description": "Titre du contenu r\u00e9f\u00e9renc\u00e9"
    },
    "image_url": {
      "type": "string",
      "description": "Image attach\u00e9e"
    },
    "likes_count": {
      "type": "number",
      "default": 0
    },
    "comments_count": {
      "type": "number",
      "default": 0
    },
    "is_public": {
      "type": "boolean",
      "default": true
    }
  },
  "required": [
    "content"
  ]
};