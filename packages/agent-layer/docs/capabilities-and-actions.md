# Capabilities & Actions

The Capability Layer governs the declaration, parameter schemas, validation, and execution of machine-actionable operations in `@goldlabelapps/agent-layer`.

## Anatomy of an `AgentAction`

An `AgentAction` represents a distinct function that an AI agent can execute:

```typescript
import type { AgentAction } from '@goldlabelapps/agent-layer';

export const calculateFareAction: AgentAction = {
  name: 'calculate_fare',
  description: 'Calculates the total passenger fare based on origin, destination, and travel class.',
  method: 'POST',
  endpoint: '/api/agent/execute',
  tags: ['ticketing', 'pricing'],
  parameters: [
    {
      name: 'originStation',
      type: 'string',
      description: '3-letter station code for departure (e.g. KGX)',
      required: true,
    },
    {
      name: 'destStation',
      type: 'string',
      description: '3-letter station code for arrival (e.g. EDB)',
      required: true,
    },
    {
      name: 'travelClass',
      type: 'string',
      description: 'Travel service class',
      required: false,
      defaultValue: 'standard',
      enum: ['standard', 'first'],
    },
  ],
  handler: async (input) => {
    const origin = input.originStation as string;
    const dest = input.destStation as string;
    const travelClass = (input.travelClass as string) || 'standard';

    const baseRate = travelClass === 'first' ? 180 : 75;

    return {
      success: true,
      data: {
        currency: 'GBP',
        fare: baseRate,
        route: `${origin} -> ${dest}`,
      },
    };
  },
};
```

---

## `CapabilityRegistry`

Use `CapabilityRegistry` to organize and query actions:

```typescript
import { CapabilityRegistry } from '@goldlabelapps/agent-layer';

const registry = new CapabilityRegistry();

// Register standalone actions
registry.registerAction(calculateFareAction);

// Group related actions into named capabilities
registry.registerCapability({
  id: 'ticketing-service',
  name: 'Rail Ticketing Service',
  description: 'Fare calculation and ticket reservations',
  actions: [calculateFareAction],
  version: '1.2.0',
});

// Lookup action
const action = registry.getAction('calculate_fare');
```

---

## Validation & Execution with `AgentExecutor`

Never execute unvalidated agent payloads directly. Use `AgentExecutor`:

```typescript
import { AgentExecutor } from '@goldlabelapps/agent-layer';

const executor = new AgentExecutor(registry);

// Execute with automatic schema validation:
const response = await executor.execute('calculate_fare', {
  originStation: 'KGX',
  destStation: 'EDB',
  travelClass: 'first',
});

if (response.success) {
  console.log('Fare:', response.data);
} else {
  console.error('Execution Error:', response.error?.message);
}
```

If an agent omits a required parameter or passes an invalid type, `AgentExecutor` returns a structured error without throwing an uncaught exception:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Action input validation failed.",
    "details": ["Missing required parameter: 'destStation'"]
  }
}
```
