
import React, { useState, useMemo } from 'react';
import { DbConfig, GeneratedCode } from './types';
import { CodeBlock } from './components/CodeBlock';

const App: React.FC = () => {
  // Pre-fill with user's specific data from the screenshot
  const [config, setConfig] = useState<DbConfig>({
    host: 'sql104.infinityfree.com',
    user: 'if0_41170388',
    password: 'Nandini9923',
    database: 'if0_41170388_host123',
    port: '3306'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({ ...prev, [name]: value }));
  };

  const generatedFiles = useMemo(() => {
    const { host, user, password, database, port } = config;
    const connectionUrl = `jdbc:mysql://${host}:${port}/${database}`;

    const dbConnectionClass = `
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {
    // Database credentials based on your configuration
    private static final String URL = "${connectionUrl}";
    private static final String USER = "${user}";
    private static final String PASSWORD = "${password}";
    private static final String DRIVER = "com.mysql.cj.jdbc.Driver";

    public static Connection getConnection() {
        Connection connection = null;
        try {
            // Load MySQL Driver
            Class.forName(DRIVER);
            // Establish Connection
            connection = DriverManager.getConnection(URL, USER, PASSWORD);
        } catch (ClassNotFoundException | SQLException e) {
            e.printStackTrace();
        }
        return connection;
    }
}
`.trim();

    const dataServlet = `
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

@WebServlet("/loginService")
public class DataServlet extends HttpServlet {
    
    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        // 1. Read the userid and password from the frontend
        String userId = request.getParameter("userid");
        String pass = request.getParameter("password");
        
        response.setContentType("text/html");
        PrintWriter out = response.getWriter();
        
        out.println("<html><head><title>Result</title></head><body>");
        out.println("<h2>Login Processed</h2>");
        out.println("<p>Attempting login for User ID: <b>" + userId + "</b></p>");

        // 2. Database Connection and Query
        try (Connection conn = DBConnection.getConnection()) {
             // Example: Searching for this user in your database
             String sql = "SELECT * FROM users WHERE username = ? AND password = ?";
             PreparedStatement pstmt = conn.prepareStatement(sql);
             pstmt.setString(1, userId);
             pstmt.setString(2, pass);
             
             ResultSet rs = pstmt.executeQuery();
             
             if (rs.next()) {
                 out.println("<h3 style='color:green'>Login Successful! Welcome " + rs.getString("name") + "</h3>");
             } else {
                 out.println("<h3 style='color:red'>Invalid Credentials or User not found in ${database}</h3>");
             }
             
        } catch (Exception e) {
            out.println("<p style='color:red'>Database Error: " + e.getMessage() + "</p>");
            e.printStackTrace();
        }

        out.println("<br><a href='index.html'>Go Back</a>");
        out.println("</body></html>");
    }
}
`.trim();

    const indexHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Page</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="login-card">
        <h1>Member Login</h1>
        <form action="loginService" method="POST">
            <div className="input-group">
                <label for="userid">User ID:</label>
                <input type="text" id="userid" name="userid" required placeholder="Enter User ID">
            </div>
            <div className="input-group">
                <label for="password">Password:</label>
                <input type="password" id="password" name="password" required placeholder="Enter Password">
            </div>
            <button type="submit" class="btn">Login</button>
        </form>
    </div>
</body>
</html>
`.trim();

    const styleCss = `
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f0f2f5;
    margin: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
}

.login-card {
    background: white;
    padding: 40px;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
    width: 100%;
    max-width: 350px;
    text-align: center;
}

h1 {
    color: #333;
    margin-bottom: 30px;
    font-size: 24px;
}

.input-group {
    text-align: left;
    margin-bottom: 20px;
}

label {
    display: block;
    margin-bottom: 8px;
    color: #666;
    font-size: 14px;
}

input {
    width: 100%;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
    box-sizing: border-box;
    font-size: 16px;
    transition: border-color 0.3s;
}

input:focus {
    outline: none;
    border-color: #4f46e5;
}

.btn {
    width: 100%;
    background-color: #4f46e5;
    color: white;
    padding: 12px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    margin-top: 10px;
}

.btn:hover {
    background-color: #4338ca;
}
`.trim();

    return [
      { id: '1', filename: 'index.html', language: 'html', content: indexHtml, description: 'Simple HTML Login Page with User ID and Password fields.' },
      { id: '2', filename: 'style.css', language: 'css', content: styleCss, description: 'CSS for the centered login form.' },
      { id: '3', filename: 'DataServlet.java', language: 'java', content: dataServlet, description: 'Servlet that reads user ID and password parameters and checks the DB.' },
      { id: '4', filename: 'DBConnection.java', language: 'java', content: dbConnectionClass, description: 'JDBC connection class for MySQL.' }
    ];
  }, [config]);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-lg">J</span>
            </div>
            <h1 className="text-lg font-bold text-slate-800">JDBC Project Architect</h1>
          </div>
          <div className="text-sm text-slate-500 font-medium hidden sm:block">
            MySQL 8.0+ | Jakarta Servlet API
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Configuration */}
        <aside className="lg:col-span-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 sticky top-24">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Database Credentials</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Hostname</label>
                <input 
                  name="host"
                  value={config.host}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">DB Username</label>
                <input 
                  name="user"
                  value={config.user}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">DB Password</label>
                <input 
                  name="password"
                  type="password"
                  value={config.password}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Database Name</label>
                <input 
                  name="database"
                  value={config.database}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Code Content */}
        <section className="lg:col-span-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Generated Project Files</h2>
            <p className="text-slate-500 mt-1">Simple HTML/CSS Login Frontend + Servlet Backend</p>
          </div>

          {generatedFiles.map(file => (
            <CodeBlock 
              key={file.id}
              filename={file.filename}
              code={file.content}
              language={file.language}
              description={file.description}
            />
          ))}

          {/* Setup Guide */}
          <div className="bg-slate-900 text-slate-100 p-8 rounded-xl shadow-lg mt-12">
            <h3 className="text-xl font-bold mb-4">How to use this project:</h3>
            <ul className="space-y-4 text-slate-300 list-disc pl-5">
              <li>Create a table named <code>users</code> in your database with columns <code>username</code>, <code>password</code>, and <code>name</code>.</li>
              <li>Place <code>index.html</code> and <code>style.css</code> in your project's web folder.</li>
              <li>Compile and place the Java files in your server's classes directory.</li>
              <li>Open <code>index.html</code> in your browser and submit the form!</li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
