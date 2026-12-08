# [METHOD] /[path]

[One sentence: what this endpoint does.]

**Authentication:** [None / Bearer token / API key in header `x-api-key`]
**Rate limit:** [e.g. 60 requests per minute]

## Request

### Path parameters
| Name | Type | Description |
|---|---|---|
| `[id]` | `string` | [Description] |

### Query parameters
| Name | Type | Required | Description |
|---|---|---|---|
| `[limit]` | `integer` | No | [Default 20, maximum 100] |

### Body
```json
{
  "[field]": "[value]",
  "[field]": 0
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `[field]` | `string` | Yes | [Description] |

### Example
```bash
curl -X [METHOD] "https://[domain]/[path]" \
  -H "Authorization: Bearer [token]" \
  -H "Content-Type: application/json" \
  -d '{"[field]": "[value]"}'
```

## Response

### 200 OK
```json
{
  "id": "[value]",
  "[field]": "[value]"
}
```

### Errors
| Status | Meaning | Example body |
|---|---|---|
| 400 | Invalid input | `{"error": "[message]"}` |
| 401 | Missing or invalid credentials | `{"error": "Unauthorized"}` |
| 404 | Resource not found | `{"error": "Not found"}` |
| 429 | Too many requests | `{"error": "Rate limit exceeded"}` |

## Notes
[Edge cases, pagination, idempotency, versioning.]
