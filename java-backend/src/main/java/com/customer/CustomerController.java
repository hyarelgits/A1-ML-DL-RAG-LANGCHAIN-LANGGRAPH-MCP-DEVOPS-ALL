package com.customer; // package com.customer
import org.springframework.beans.factory.annotation.Autowired; // Autowired - To inject object - Like import in Python - Spring will give us object automatically
import org.springframework.beans.factory.annotation.Value; // Value - To read from application.properties - Example: python.ml.url
import org.springframework.jdbc.core.JdbcTemplate; // JdbcTemplate - To run SQL queries to PostgreSQL - Like psycopg2 cursor in Python - Simple, no JPA Entity needed for demo
import org.springframework.web.bind.annotation.*; // * = All annotations - RestController, GetMapping, PostMapping, RequestParam, CrossOrigin
import org.springframework.web.client.RestTemplate; // RestTemplate - To call Python ML Service
import java.util.*; // java.util.* = List, Map, HashMap - To return JSON
//@RestController // @RestController = This is API controller - Like FastAPI app in Python - All functions here are APIs
@RestController
@CrossOrigin(origins = "*") // @CrossOrigin = CORS - Allow React on 3000 to call Java on 8080 - Like CORSMiddleware in Python - Very Important, without this React gets CORS error
@RequestMapping("/api") // @RequestMapping("/api") = All APIs start with /api - Example: /api/customers, /api/predict - React will call http://localhost:8080/api/predict
public class CustomerController { // CustomerController = Controller class
    @Autowired // @Autowired = Spring will give us JdbcTemplate object - No need to create manually
    private JdbcTemplate jdbcTemplate; // jdbcTemplate = Tool to run SQL to PostgreSQL - Like psycopg2 connection in Python
    @Autowired // @Autowired = Spring will give us RestTemplate object - From CustomerApp.java @Bean
    private RestTemplate restTemplate; // restTemplate = Tool to call Python ML Service - Like axios in React
    @Value("${python.ml.url}") // @Value = Read python.ml.url from application.properties - http://localhost:8000
    private String pythonMlUrl; // pythonMlUrl = http://localhost:8000 - Python ML Service URL
    // --- API 1 - HOME - Check Java Is Running ---
    @GetMapping("") // @GetMapping("/") = GET /api/ - Home - Like @app.get("/") in Python
    public Map<String, String> home() { // home function - Returns Map = JSON
        Map<String, String> map = new HashMap<>(); // HashMap = Dict in Python - To return JSON
        map.put("message", "Java Backend running - Spring Boot - Port 8080 - Calls Python ML on 8000"); // put message
        return map; // return JSON - React will show this
    }
    // --- API 2 - PREDICT - Main API - React Calls Java, Java Calls Python, Java Saves To PostgreSQL ---
    @PostMapping("/predict") // @PostMapping = POST /api/predict - POST because we save data - In Python we used GET for simplicity, in Java we use POST - Best practice for Microservices - React will use POST
    public Map<String, Object> predict(@RequestParam int age, @RequestParam int monthly_spend, @RequestParam int visits, @RequestParam("tenure_months") int tenureMonths) { // @RequestParam = Input from URL - Example: ?age=35&monthly_spend=2500&visits=8&tenure_months=18 - tenure_months in URL, tenureMonths in Java - Java uses camelCase, URL uses snake_case - @RequestParam("tenure_months") maps it
        // Step 1 - Call Python ML Service - Microservices: Java -> Python - RestTemplate.getForObject = Call Python API - Like axios.get in React
        String pythonUrl = pythonMlUrl + "/ml-predict?age=" + age + "&monthly_spend=" + monthly_spend + "&visits=" + visits + "&tenure_months=" + tenureMonths; // Build Python URL - http://localhost:8000/ml-predict?age=35...
        Map<String, Object> mlResult = restTemplate.getForObject(pythonUrl, Map.class); // getForObject = Call Python, get JSON as Map - mlResult contains high_value, label, predicted_spend, reason, model_used, top_factor from Python XGBoost
        // Step 2 - Save Prediction To PostgreSQL - Java saves, not Python - Main Backend responsibility - Java is owner of DB
        String label = (String) mlResult.get("label"); // Get label from Python result - High Value Customer or Normal Customer
        Double predictedSpend = ((Number) mlResult.get("predicted_spend")).doubleValue(); // Get predicted_spend - Convert Number to Double
        String modelUsed = (String) mlResult.get("model_used"); // Get model_used - xgboost
        String shapReason = (String) mlResult.get("reason"); // Get reason - SHAP reason
        // INSERT INTO predictions - Same table as Python - Java uses JdbcTemplate.update = INSERT - Like cur.execute in Python
        jdbcTemplate.update("INSERT INTO predictions (age, monthly_spend, visits, tenure_months, predicted_label, predicted_spend, model_used, shap_reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", age, monthly_spend, visits, tenureMonths, label, predictedSpend, modelUsed, shapReason); // ? = placeholder - Values in order - Like %s in Python
        // Step 3 - Add saved_to_postgres = true - For React to show Saved
        mlResult.put("saved_to_postgres", true); // put = Add key - React will show Saved To PostgreSQL: Yes
        mlResult.put("via", "React -> Java (8080) -> Python ML (8000) -> PostgreSQL"); // put via - To show Microservices flow to participants
        return mlResult; // Return to React - React will show Result + Graph
    }
    // --- API 3 - ALL CUSTOMERS - From PostgreSQL - Java Reads DB Directly, No Need Python ---
    @GetMapping("/customers") // GET /api/customers - React calls Java, Java reads PostgreSQL directly - No need to call Python for customers - Because customers are in DB, not ML
    public List<Map<String, Object>> getCustomers() { // Returns List of Maps = List of JSON - React table will show
        // queryForList = Run SELECT, get all rows as List - Like cur.fetchall in Python
        return jdbcTemplate.queryForList("SELECT age, monthly_spend, visits, tenure_months, high_value FROM customers ORDER BY id"); // SELECT - Get 20 customers - ORDER BY id = In order 1 to 20
    }
    // --- API 4 - HISTORY - From PostgreSQL - Java Reads DB Directly ---
    @GetMapping("/history") // GET /api/history - React calls Java
    public List<Map<String, Object>> getHistory() { // Returns List
        return jdbcTemplate.queryForList("SELECT age, monthly_spend, visits, tenure_months, predicted_label, predicted_spend, model_used, shap_reason, created_at FROM predictions ORDER BY id DESC LIMIT 20"); // SELECT last 20 predictions - ORDER BY id DESC = Newest first
    }
    // --- API 5 - RAG ASK - React Calls Java, Java Calls Python RAG, Java Returns To React ---
    @PostMapping("/rag-ask") // POST /api/rag-ask?question=... - POST because we save RAG log in Python - Java calls Python, Python saves to rag_logs
    public Map<String, Object> ragAsk(@RequestParam String question) { // @RequestParam String question - Question from React - Example: What to offer to young Pune customer?
        // Call Python RAG - Java -> Python - RestTemplate - Encode question - Spaces, ? etc. need encoding - RestTemplate will handle if we use UriComponentsBuilder - For simplicity, replace space with %20 - In real code, use UriComponentsBuilder
        String encodedQuestion = question.replace(" ", "%20").replace("?", "%3F"); // replace space with %20, ? with %3F - Simple encoding for demo - For full encoding, use URLEncoder.encode in real code
        String pythonUrl = pythonMlUrl + "/ml-rag-ask?question=" + encodedQuestion; // Build Python URL - http://localhost:8000/ml-rag-ask?question=...
        Map<String, Object> ragResult = restTemplate.getForObject(pythonUrl, Map.class); // Call Python RAG - Python runs LangGraph: Retrieve -> Check -> Answer -> Save to rag_logs
        ragResult.put("via", "React -> Java (8080) -> Python RAG (8000) -> ChromaDB + LangGraph"); // Add via - To show flow
        return ragResult; // Return to React - React will show RAG Answer
    }
    // --- API 6 - MCP TOOLS - React Calls Java, Java Calls Python MCP Tools ---
    @GetMapping("/mcp-tools") // GET /api/mcp-tools - React calls Java
    public Map<String, Object> mcpTools() { // Returns Map
        String pythonUrl = pythonMlUrl + "/ml-mcp-tools"; // Python URL for MCP tools
        Map<String, Object> mcpResult = restTemplate.getForObject(pythonUrl, Map.class); // Call Python - Get MCP tools list
        return mcpResult; // Return to React - React will show MCP Tools list
    }
}


