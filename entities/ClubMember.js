module.exports = {
  "name": "ClubMember",
  "type": "object",
  "properties": {
    "club_id": {
      "type": "string"
    },
    "club_name": {
      "type": "string"
    },
    "role": {
      "type": "string",
      "enum": [
        "member",
        "admin"
      ],
      "default": "member"
    }
  },
  "required": [
    "club_id"
  ]
};