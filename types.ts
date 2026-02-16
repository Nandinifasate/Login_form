
export interface DbConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port: string;
}

export interface GeneratedCode {
  id: string;
  filename: string;
  language: string;
  content: string;
  description: string;
}
