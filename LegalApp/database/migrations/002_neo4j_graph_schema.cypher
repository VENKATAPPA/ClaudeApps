// NyayaOne AI — Neo4j Graph Database Schema
// Investigation Intelligence, Entity Relationship Mapping

// ─── Constraints & Indexes ────────────────────────────────────────────────────

CREATE CONSTRAINT subject_id_unique IF NOT EXISTS
    FOR (s:Subject) REQUIRE s.id IS UNIQUE;

CREATE CONSTRAINT entity_id_unique IF NOT EXISTS
    FOR (e:Entity) REQUIRE e.id IS UNIQUE;

CREATE CONSTRAINT case_id_unique IF NOT EXISTS
    FOR (c:Case) REQUIRE c.id IS UNIQUE;

CREATE CONSTRAINT org_id_unique IF NOT EXISTS
    FOR (o:Organization) REQUIRE o.id IS UNIQUE;

CREATE INDEX subject_name_idx IF NOT EXISTS
    FOR (s:Subject) ON (s.name);

CREATE INDEX entity_type_idx IF NOT EXISTS
    FOR (e:Entity) ON (e.type);

CREATE FULLTEXT INDEX subject_search IF NOT EXISTS
    FOR (s:Subject) ON EACH [s.name, s.description, s.aliases];

// ─── Node Types ───────────────────────────────────────────────────────────────

// Investigation Subject (Person, Organization, Vehicle, IP)
// CREATE (:Subject {
//     id: "subj_001",
//     tenantId: "ten_001",
//     investigationId: "inv_001",
//     name: "Rajiv Kumar",
//     type: "person",          // person | organization | ip_address | account | vehicle
//     riskScore: 96,
//     aliases: ["RK", "Raju"],
//     identifiers: {
//         aadhar: "xxxx-xxxx-xxxx",
//         pan: "ABCDE1234F",
//         passport: "Z1234567"
//     },
//     tags: ["suspect", "primary"],
//     createdAt: datetime()
// })

// Financial Account
// CREATE (:Account {
//     id: "acc_001",
//     accountNumber: "xxxx1234",
//     bankName: "SBI",
//     ifscCode: "SBIN0001234",
//     type: "savings",
//     riskScore: 78
// })

// Communication Device
// CREATE (:Device {
//     id: "dev_001",
//     type: "mobile",
//     imei: "xxxx",
//     phoneNumber: "+91-98XXXXXXXX",
//     model: "iPhone 14",
//     riskScore: 67
// })

// ─── Relationship Types ───────────────────────────────────────────────────────

// Person → Organization
// MATCH (p:Subject {id:"subj_001"}), (o:Organization {id:"org_001"})
// CREATE (p)-[:DIRECTOR_OF {since: date("2020-01-01"), evidence: ["ev_001"]}]->(o)

// Financial Transfer
// MATCH (acc1:Account {id:"acc_001"}), (acc2:Account {id:"acc_002"})
// CREATE (acc1)-[:TRANSFERRED {
//     amount: 4700000,
//     currency: "INR",
//     date: datetime("2024-10-15"),
//     evidenceId: "ev_045",
//     suspicious: true,
//     transactionRef: "TXN2024101500089"
// }]->(acc2)

// Communication Link
// MATCH (p1:Subject {id:"subj_001"}), (p2:Subject {id:"subj_002"})
// CREATE (p1)-[:COMMUNICATED_WITH {
//     channel: "whatsapp",
//     frequency: "daily",
//     firstContact: datetime("2024-09-01"),
//     lastContact: datetime("2024-11-30"),
//     messageCount: 847,
//     evidenceId: "ev_089"
// }]->(p2)

// ─── Investigation Graph Queries ──────────────────────────────────────────────

// Find all entities connected to a primary suspect (2 hops)
// MATCH (suspect:Subject {id: $suspectId})-[*1..2]-(connected)
// WHERE connected.tenantId = $tenantId
// RETURN suspect, connected, relationships

// Find money laundering path between accounts
// MATCH path = (source:Account)-[:TRANSFERRED*1..5]->(destination:Account)
// WHERE source.id = $sourceId
//   AND ALL(r IN relationships(path) WHERE r.suspicious = true)
// RETURN path ORDER BY length(path)

// Community detection — find fraud networks
// CALL gds.louvain.stream('investigation-graph')
// YIELD nodeId, communityId
// RETURN gds.util.asNode(nodeId).name AS name, communityId
// ORDER BY communityId

// Centrality analysis — find key nodes
// CALL gds.betweenness.stream('investigation-graph')
// YIELD nodeId, score
// RETURN gds.util.asNode(nodeId).name AS name, score
// ORDER BY score DESC LIMIT 20

// Shortest path between two suspects
// MATCH (a:Subject {id: $suspect1}), (b:Subject {id: $suspect2})
// CALL gds.shortestPath.dijkstra.stream('investigation-graph', {
//     sourceNode: id(a),
//     targetNode: id(b),
//     relationshipWeightProperty: 'riskScore'
// })
// YIELD index, sourceNode, targetNode, totalCost, nodeIds, path
// RETURN path

// ─── Seed Data for Investigation Intelligence Demo ────────────────────────────

// Primary suspect
MERGE (s1:Subject {id: "subj_001"})
SET s1 = {
    id: "subj_001",
    tenantId: "demo_tenant",
    name: "Rajiv Kumar",
    type: "person",
    riskScore: 96,
    tags: ["primary_suspect", "financial_fraud"],
    createdAt: datetime()
};

// Shell company
MERGE (o1:Organization {id: "org_001"})
SET o1 = {
    id: "org_001",
    tenantId: "demo_tenant",
    name: "TechFraud LLC",
    type: "shell_company",
    riskScore: 89,
    registrationNumber: "CIN123456",
    jurisdiction: "Mauritius"
};

// Crypto exchange
MERGE (o2:Organization {id: "org_002"})
SET o2 = {
    id: "org_002",
    tenantId: "demo_tenant",
    name: "Crypto Exchange X",
    type: "crypto_exchange",
    riskScore: 78
};

// Associate
MERGE (s2:Subject {id: "subj_002"})
SET s2 = {
    id: "subj_002",
    tenantId: "demo_tenant",
    name: "Anon Group Member",
    type: "person",
    riskScore: 82
};

// Relationships
MATCH (s1:Subject {id:"subj_001"}), (o1:Organization {id:"org_001"})
MERGE (s1)-[:DIRECTOR_OF {since: date("2022-01-01"), evidence: ["ev_001"]}]->(o1);

MATCH (o1:Organization {id:"org_001"}), (o2:Organization {id:"org_002"})
MERGE (o1)-[:TRANSFERRED {amount: 47000000, currency: "INR", date: datetime("2024-10-15"), suspicious: true}]->(o2);

MATCH (s1:Subject {id:"subj_001"}), (s2:Subject {id:"subj_002"})
MERGE (s1)-[:COMMUNICATED_WITH {channel: "encrypted", frequency: "daily", messageCount: 247}]->(s2);
