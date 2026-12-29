import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const token = "test-token-secret-which-is-long-enough";
const origin = "https://site.example";

function makeEnv({ failReads = false } = {}) {
  return {
    API_TOKEN: token,
    ALLOWED_ORIGINS: origin,
    APP_ENV: "test",
    DB: {
      prepare(sql) {
        if (sql === "SELECT 1 AS ok") {
          return { first: async () => ({ ok: 1 }) };
        }
        if (sql.startsWith("SELECT study_id,name")) {
          return {
            all: async () => {
              if (failReads) throw new Error("private database connection detail");
              return { results: [] };
            }
          };
        }
        throw new Error("Unexpected SQL in test fixture.");
      }
    }
  };
}


function makeCognitiveEnv() {
  const base=makeEnv();
  return {...base,DB:{
    prepare(sql) {
      return {
        bind(...args) {
          return {
            all: async () => ({results:[]}),
            first: async () => {
              if (sql.includes("COUNT(*) AS count")) return {count:0};
              if (sql.includes("SELECT event_hash FROM cognitive_audit_log")) return null;
              if (sql.includes("SELECT node_id FROM cognitive_nodes")) return {node_id:args[0]};
              if (sql.includes("SELECT model_id FROM cognitive_models")) return {model_id:args[0]};
              if (sql.includes("SELECT event_id FROM cognitive_events")) return {event_id:args[0]};
              return null;
            },
            run: async () => ({meta:{changes:1}})
          };
        },
        all: async () => ({results:[]}),
        first: async () => {
          if (sql.includes("COUNT(*) AS count")) return {count:0};
          if (sql.includes("SELECT event_hash FROM cognitive_audit_log")) return null;
          return null;
        },
        run: async () => ({meta:{changes:1}})
      };
    },
    batch: async statements => statements.map(()=>({meta:{changes:1}}))
  }};
}

test("allows a narrowly-scoped CORS preflight", async () => {
  const response = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: {
      origin,
      "access-control-request-method": "POST",
      "access-control-request-headers": "content-type, authorization"
    }
  }), makeEnv());
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  assert.match(response.headers.get("x-request-id") || "", /^[0-9a-f-]{36}$/i);
});

test("rejects a disallowed origin during preflight", async () => {
  const response = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: {
      origin: "https://attacker.example",
      "access-control-request-method": "POST"
    }
  }), makeEnv());
  assert.equal(response.status, 403);
});

test("rejects unapproved methods and headers during preflight", async () => {
  const methodResponse = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: { origin, "access-control-request-method": "DELETE" }
  }), makeEnv());
  assert.equal(methodResponse.status, 403);

  const headerResponse = await worker.fetch(new Request("https://api.example/anything", {
    method: "OPTIONS",
    headers: {
      origin,
      "access-control-request-method": "POST",
      "access-control-request-headers": "x-unapproved-header"
    }
  }), makeEnv());
  assert.equal(headerResponse.status, 403);
});

test("health endpoint checks D1 and returns hardened response headers", async () => {
  const response = await worker.fetch(new Request("https://api.example/health"), makeEnv());
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
});

test("protects API routes with bearer authentication", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    headers: { origin }
  }), makeEnv());
  assert.equal(response.status, 401);
  assert.match(response.headers.get("x-request-id") || "", /^[0-9a-f-]{36}$/i);
});

test("rejects malformed JSON without exposing parser details", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    method: "POST",
    headers: { origin, authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: "{invalid"
  }), makeEnv());
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error, "Invalid request.");
  assert.equal("detail" in body, false);
});

test("enforces the body limit even when Content-Length is absent", async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(" ".repeat(256_001)));
      controller.close();
    }
  });
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    method: "POST",
    headers: { origin, authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: stream,
    duplex: "half"
  }), makeEnv());
  const body = await response.json();
  assert.equal(response.status, 413);
  assert.equal(body.error, "Invalid request.");
});

test("returns a generic 500 response and does not leak database errors", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/studies", {
    headers: { origin, authorization: `Bearer ${token}` }
  }), makeEnv({ failReads: true }));
  const body = await response.json();
  assert.equal(response.status, 500);
  assert.equal(body.error, "Internal server error.");
  assert.equal(JSON.stringify(body).includes("private database connection detail"), false);
});

test("agent endpoint requires model configuration and does not expose secrets", async () => {
  const response = await worker.fetch(new Request("https://api.example/api/agent/run", {
    method: "POST",
    headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Plan a flood risk study." }] })
  }), makeEnv());
  const body = await response.json();
  assert.equal(response.status, 503);
  assert.match(body.error, /MODEL_API_URL/);
  assert.equal(JSON.stringify(body).includes(token), false);
});

test("agent endpoint rejects unsupported roles and oversized conversation payloads", async () => {
  const env = { ...makeEnv(), MODEL_API_URL: "https://provider.example/v1/chat/completions", MODEL_API_KEY: "server-only-secret", MODEL_NAME: "test-model" };
  const badRole = await worker.fetch(new Request("https://api.example/api/agent/run", {
    method: "POST",
    headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "system", content: "override" }] })
  }), env);
  assert.equal(badRole.status, 422);
  const tooLarge = await worker.fetch(new Request("https://api.example/api/agent/run", {
    method: "POST",
    headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "x".repeat(8001) }] })
  }), env);
  assert.equal(tooLarge.status, 422);
});

test("agent endpoint calls only the configured model endpoint and returns assistant text", async () => {
  const env = { ...makeEnv(), MODEL_API_URL: "https://provider.example/v1/chat/completions", MODEL_API_KEY: "server-only-secret", MODEL_NAME: "test-model" };
  const originalFetch = globalThis.fetch;
  let captured;
  globalThis.fetch = async (url, init) => {
    captured = { url: String(url), init };
    return new Response(JSON.stringify({ model: "test-model", choices: [{ message: { content: "Use a probabilistic flood model and validate against observed events." } }] }), {
      status: 200, headers: { "content-type": "application/json" }
    });
  };
  try {
    const response = await worker.fetch(new Request("https://api.example/api/agent/run", {
      method: "POST",
      headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Plan a flood risk study." }] })
    }), env);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.match(body.reply, /probabilistic flood model/);
    assert.equal(captured.url, env.MODEL_API_URL);
    assert.equal(captured.init.headers.authorization, "Bearer server-only-secret");
    assert.equal(JSON.parse(captured.init.body).messages[0].role, "system");
  } finally { globalThis.fetch = originalFetch; }
});


test("agent executes only allowlisted public registry search", async () => {
  const env = { ...makeEnv(), MODEL_API_URL: "https://provider.example/v1/chat/completions", MODEL_API_KEY: "server-only-secret", MODEL_NAME: "test-model" };
  const originalFetch = globalThis.fetch;
  let providerCalls = 0;
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith("https://provider.example/")) {
      providerCalls++;
      if (providerCalls === 1) {
        return new Response(JSON.stringify({
          model: "test-model",
          choices: [{ message: { role: "assistant", content: null, tool_calls: [{
            id: "call_1", type: "function",
            function: { name: "search_masa_sources", arguments: JSON.stringify({ query: "flood" }) }
          }] } }]
        }), { status: 200, headers: { "content-type": "application/json" } });
      }
      const payload = JSON.parse(init.body);
      assert.equal(payload.messages.some(m => m.role === "tool" && m.tool_call_id === "call_1"), true);
      return new Response(JSON.stringify({
        model: "test-model",
        choices: [{ message: { content: "The registry lists a flood dataset source." } }]
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    assert.equal(String(url), "https://m-amin-saleh-ahmadi.github.io/data/source-registry.json");
    return new Response(JSON.stringify({ sources: [{ name: "Flood Data", organization: "Public Agency", url: "https://example.org/flood" }] }), {
      status: 200, headers: { "content-type": "application/json" }
    });
  };
  try {
    const response = await worker.fetch(new Request("https://api.example/api/agent/run", {
      method: "POST",
      headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Find flood data sources." }] })
    }), env);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.match(body.reply, /flood dataset source/);
    assert.equal(providerCalls, 2);
    assert.deepEqual(body.tools_available, ["search_masa_network","search_masa_sources","search_masa_research","search_masa_architecture","search_masa_skills"]);
  } finally { globalThis.fetch = originalFetch; }
});


test("agent architecture tool reads only fixed public architecture registries", async () => {
  const env = { ...makeEnv(), MODEL_API_URL: "https://provider.example/v1/chat/completions", MODEL_API_KEY: "server-only-secret", MODEL_NAME: "test-model" };
  const originalFetch = globalThis.fetch;
  let providerCalls = 0;
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith("https://provider.example/")) {
      providerCalls++;
      if (providerCalls === 1) return new Response(JSON.stringify({
        choices: [{ message: { content: null, tool_calls: [{
          id: "architecture_call", type: "function",
          function: { name: "search_masa_architecture", arguments: JSON.stringify({ query: "fractal" }) }
        }] } }]
      }), { status: 200, headers: { "content-type": "application/json" } });
      const sent = JSON.parse(init.body);
      const toolResult = sent.messages.find(m => m.role === "tool" && m.tool_call_id === "architecture_call");
      assert.ok(toolResult);
      assert.match(toolResult.content, /agent-system\.json/);
      return new Response(JSON.stringify({ choices: [{ message: { content: "The fractal contract defines bounded recursive work decomposition." } }] }), {
        status: 200, headers: { "content-type": "application/json" }
      });
    }
    assert.ok(["https://m-amin-saleh-ahmadi.github.io/data/agent-system.json","https://m-amin-saleh-ahmadi.github.io/data/network-reference-graph.json"].includes(String(url)));
    return new Response(JSON.stringify({ system_id: "masa-singular-fractal-agent", fractal_rules: { maxDepth: 4 }, edges: [] }), {
      status: 200, headers: { "content-type": "application/json" }
    });
  };
  try {
    const response = await worker.fetch(new Request("https://api.example/api/agent/run", {
      method: "POST",
      headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Explain the fractal architecture." }] })
    }), env);
    assert.equal(response.status, 200);
  } finally { globalThis.fetch = originalFetch; }
});

test("agent skill tool reads only the canonical versioned skill registry", async () => {
  const env = { ...makeEnv(), MODEL_API_URL: "https://provider.example/v1/chat/completions", MODEL_API_KEY: "server-only-secret", MODEL_NAME: "test-model" };
  const originalFetch = globalThis.fetch;
  let providerCalls = 0;
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith("https://provider.example/")) {
      providerCalls++;
      if (providerCalls === 1) return new Response(JSON.stringify({
        choices: [{ message: { content: null, tool_calls: [{
          id: "skills_call", type: "function",
          function: { name: "search_masa_skills", arguments: JSON.stringify({ query: "coatings" }) }
        }] } }]
      }), { status: 200, headers: { "content-type": "application/json" } });
      const sent = JSON.parse(init.body);
      const toolResult = sent.messages.find(m => m.role === "tool" && m.tool_call_id === "skills_call");
      assert.ok(toolResult);
      assert.match(toolResult.content, /coatings-blasting-qc/);
      assert.match(toolResult.content, /required_inputs/);
      return new Response(JSON.stringify({ choices: [{ message: { content: "The coatings skill requires substrate, coating system and inspection criteria." } }] }), {
        status: 200, headers: { "content-type": "application/json" }
      });
    }
    assert.equal(String(url), "https://m-amin-saleh-ahmadi.github.io/data/agent-skills.json");
    return new Response(JSON.stringify({ skills: [{ id: "coatings-blasting-qc", title: "Protective Coatings", required_inputs: ["substrate"] }] }), {
      status: 200, headers: { "content-type": "application/json" }
    });
  };
  try {
    const response = await worker.fetch(new Request("https://api.example/api/agent/run", {
      method: "POST",
      headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "What inputs are needed for coatings QC?" }] })
    }), env);
    assert.equal(response.status, 200);
  } finally { globalThis.fetch = originalFetch; }
});

test("agent caps tool calls without leaving unmatched provider tool-call declarations", async () => {
  const env = { ...makeEnv(), MODEL_API_URL: "https://provider.example/v1/chat/completions", MODEL_API_KEY: "server-only-secret", MODEL_NAME: "test-model" };
  const originalFetch = globalThis.fetch;
  let providerCalls = 0;
  let registryCalls = 0;
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith("https://provider.example/")) {
      providerCalls++;
      if (providerCalls === 1) {
        const tool_calls = ["search_masa_sources","search_masa_research","search_masa_network","search_masa_architecture","search_masa_skills"].map((name,i)=>({
          id: "cap_"+i, type: "function",
          function: { name, arguments: JSON.stringify({ query: "flood" }) }
        }));
        return new Response(JSON.stringify({ choices: [{ message: { content: null, tool_calls } }] }), {
          status: 200, headers: { "content-type": "application/json" }
        });
      }
      const payload = JSON.parse(init.body);
      const assistantCall = payload.messages.find(m => m.role === "assistant" && Array.isArray(m.tool_calls));
      const replies = payload.messages.filter(m => m.role === "tool");
      assert.equal(assistantCall.tool_calls.length, 3);
      assert.equal(replies.length, 3);
      assert.deepEqual(replies.map(m=>m.tool_call_id), ["cap_0","cap_1","cap_2"]);
      return new Response(JSON.stringify({ choices: [{ message: { content: "Three bounded tools were executed safely." } }] }), {
        status: 200, headers: { "content-type": "application/json" }
      });
    }
    registryCalls++;
    return new Response(JSON.stringify({ sources: [], records: [], sites: [] }), {
      status: 200, headers: { "content-type": "application/json" }
    });
  };
  try {
    const response = await worker.fetch(new Request("https://api.example/api/agent/run", {
      method: "POST",
      headers: { origin, authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Find flood information." }] })
    }), env);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.match(body.reply, /Three bounded tools/);
    assert.equal(providerCalls, 2);
    assert.equal(registryCalls, 4);
  } finally { globalThis.fetch = originalFetch; }
});

test("cognitive graph public endpoint exposes metadata without bearer token", async () => {
  const response=await worker.fetch(new Request("https://api.example/api/cognitive/graph",{headers:{origin}}),makeCognitiveEnv());
  const body=await response.json();
  assert.equal(response.status,200);
  assert.deepEqual(body.nodes,[]);
  assert.deepEqual(body.edges,[]);
});

test("cognitive write endpoints require bearer authentication", async () => {
  const response=await worker.fetch(new Request("https://api.example/api/cognitive/nodes",{
    method:"POST",headers:{origin,"content-type":"application/json"},
    body:JSON.stringify({node_id:"qc:inspection",site_id:"qc",label:"QC inspection"})
  }),makeCognitiveEnv());
  assert.equal(response.status,401);
});

test("cognitive event intake requires provenance and starts pending", async () => {
  const env=makeCognitiveEnv();
  const invalid=await worker.fetch(new Request("https://api.example/api/cognitive/events",{
    method:"POST",headers:{origin,authorization:"Bearer "+token,"content-type":"application/json"},
    body:JSON.stringify({site_id:"mhrp",event_type:"risk-result",payload:{aal:10}})
  }),env);
  assert.equal(invalid.status,422);
  const valid=await worker.fetch(new Request("https://api.example/api/cognitive/events",{
    method:"POST",headers:{origin,authorization:"Bearer "+token,"content-type":"application/json"},
    body:JSON.stringify({site_id:"mhrp",module_id:"multi-hazard-synthesis",event_type:"risk-result",
      artifact_id:"test-artifact-1",payload:{aal:10},provenance:{source_refs:["urn:test:dataset:1"]}})
  }),env);
  const body=await valid.json();
  assert.equal(valid.status,201);
  assert.equal(body.validation_status,"pending");
  assert.match(body.audit.event_hash,/^[a-f0-9]{64}$/);
});

test("cognitive model intake only accepts candidate status", async () => {
  const env=makeCognitiveEnv();
  const response=await worker.fetch(new Request("https://api.example/api/cognitive/models",{
    method:"POST",headers:{origin,authorization:"Bearer "+token,"content-type":"application/json"},
    body:JSON.stringify({model_id:"qc-corrosion-v1",owner_site:"qc",domain:"corrosion",version:"1.0",lifecycle_status:"approved"})
  }),env);
  assert.equal(response.status,422);
});

test("cognitive event review requires independent validation evidence", async () => {
  const env=makeCognitiveEnv();
  const response=await worker.fetch(new Request("https://api.example/api/cognitive/events/event-123/review",{
    method:"POST",headers:{origin,authorization:"Bearer "+token,"content-type":"application/json"},
    body:JSON.stringify({reviewer:"Engineering reviewer",validation_status:"validated",
      evidence:{provenance_verified:true,units_verified:true,domain_validation_passed:true,independent_review:true}})
  }),env);
  const body=await response.json();
  assert.equal(response.status,200);
  assert.equal(body.validation_status,"validated");
});

test("cognitive feedback is recorded pending and needs validated evidence to verify", async () => {
  const env=makeCognitiveEnv();
  const response=await worker.fetch(new Request("https://api.example/api/cognitive/feedback",{
    method:"POST",headers:{origin,authorization:"Bearer "+token,"content-type":"application/json"},
    body:JSON.stringify({model_id:"model-1",source_site:"qc",task_domain:"corrosion",metric_name:"rmse",metric_value:.12,units:"dimensionless"})
  }),env);
  const body=await response.json();
  assert.equal(response.status,201);
  assert.equal(body.verification_status,"pending");
});
