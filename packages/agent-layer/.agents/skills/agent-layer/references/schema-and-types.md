# Schema and Types Reference

Reference for data structures, parameter types, and validation rules in `@goldlabelapps/agent-layer`.

## Parameter Types

Parameters support the following primitives defined in `ParameterType`:

| Type | Validated JavaScript Type | Description |
| :--- | :--- | :--- |
| `'string'` | `typeof val === 'string'` | Character string values. |
| `'number'` | `typeof val === 'number' && !isNaN(val)` | Numeric integers or floating point values. |
| `'boolean'` | `typeof val === 'boolean'` | Boolean `true` or `false`. |
| `'array'` | `Array.isArray(val)` | List of items. |
| `'object'` | `typeof val === 'object' && !Array.isArray(val)` | Key-value object dictionaries. |

---

## Action Parameter Interface

```typescript
export interface ActionParameter {
  /** Identifier used in action inputs. */
  name: string;
  /** Primitive type. */
  type: ParameterType;
  /** Human and agent description of the parameter. */
  description: string;
  /** Whether the field is mandatory. */
  required: boolean;
  /** Default value if omitted. */
  defaultValue?: unknown;
  /** Allowed enumeration values. */
  enum?: unknown[];
}
```

---

## Action Result Interface

```typescript
export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  metadata?: Record<string, unknown>;
}
```

Standard error codes:
- `'ACTION_NOT_FOUND'`: The requested action is not registered.
- `'VALIDATION_ERROR'`: Input parameters failed schema validation.
- `'EXECUTION_FAILED'`: The action handler threw an unhandled exception.
- `'BAD_REQUEST'`: Malformed request payload or missing action field.
