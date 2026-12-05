# Knowledge Graph

The `KnowledgeGraph` class models explicit domain knowledge, relational links, and operating constraints for AI agents.

## Why a Dedicated Knowledge Graph?

Language models perform extensive inference to extract facts from unstructured text. When an autonomous agent must decide whether a product is eligible or what prerequisites exist, extracting this from prose introduces non-deterministic errors.

A `KnowledgeGraph` replaces inference with explicit graph queries:

```typescript
import { KnowledgeGraph } from '@goldlabelapps/agent-layer';

const graph = new KnowledgeGraph('PetTravel');

// 1. Add Entities
graph.addEntity({
  id: 'dest:australia',
  type: 'Country',
  name: 'Australia',
  attributes: {
    isoCode: 'AU',
    biosecurityTier: 'strict',
    quarantineRequired: true,
  },
  provenance: {
    sourceUrl: 'https://daff.gov.au/pet-import',
    updatedAt: '2026-01-15T00:00:00Z',
    confidence: 1.0,
  },
});

graph.addEntity({
  id: 'req:rnatt',
  type: 'Requirement',
  name: 'Rabies Neutralising Antibody Titre Test',
  attributes: {
    bloodSampleWaitDays: 180,
    minTitreIuMl: 0.5,
  },
});

// 2. Add Relational Edges
graph.addRelation({
  subjectId: 'dest:australia',
  predicate: 'mandates_requirement',
  objectId: 'req:rnatt',
});

// 3. Add Constraints
graph.addConstraint({
  id: 'c-rabies-titre-min',
  targetType: 'Requirement',
  field: 'attributes.minTitreIuMl',
  operator: 'gte',
  value: 0.5,
  description: 'Titre level must be at least 0.5 IU/ml',
});
```

---

## Querying the Knowledge Graph

```typescript
// Query by ID:
const country = graph.getEntity('dest:australia');

// Query by Type:
const countries = graph.getEntitiesByType('Country');

// Query Relations:
const relations = graph.getRelationsForEntity('dest:australia');

// Query Constraints:
const constraints = graph.getConstraintsForType('Requirement');
```

---

## Serialization & API Export

`graph.toJSON()` serializes the entire graph state into a structured JSON payload:

```typescript
const payload = graph.toJSON();
```

Output:
```json
{
  "domainName": "PetTravel",
  "entities": [...],
  "relations": [...],
  "constraints": [...]
}
```
This payload is served directly by `AgentHttpRouter` at `/api/agent/knowledge`.
