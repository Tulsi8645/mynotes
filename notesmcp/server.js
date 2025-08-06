#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import axios from 'axios';

// Configuration - Notes API base URL (no auth)
const NOTE_API_BASE_URL = process.env.NOTE_API_URL || 'http://localhost:5000/api/notes';

class NotesMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: "notes-mcp-server",
        version: "0.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
  }

  setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "get_notes",
            description: "Get all notes",
            inputSchema: {
              type: "object",
              properties: {
                limit: {
                  type: "number",
                  description: "Limit number of notes returned",
                },
              },
            },
          },
          {
            name: "create_note",
            description: "Create a new note",
            inputSchema: {
              type: "object",
              properties: {
                title: {
                  type: "string",
                  description: "Note title (required)",
                },
                content: {
                  type: "string",
                  description: "Note content (required)",
                },
              },
              required: ["title", "content"],
            },
          },
          {
            name: "update_note",
            description: "Update an existing note",
            inputSchema: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  description: "Note ID (required)",
                },
                title: {
                  type: "string",
                  description: "Updated title",
                },
                content: {
                  type: "string",
                  description: "Updated content",
                },
              },
              required: ["id"],
            },
          },
          {
            name: "delete_note",
            description: "Delete a note",
            inputSchema: {
              type: "object",
              properties: {
                id: {
                  type: "string",
                  description: "Note ID to delete (required)",
                },
              },
              required: ["id"],
            },
          },
          {
            name: "search_notes",
            description: "Search notes by keyword",
            inputSchema: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description: "Search query (required)",
                },
              },
              required: ["query"],
            },
          },
        ],
      };
    });

    // Tool handlers
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "get_notes":
            return await this.getNotes(args);
          case "create_note":
            return await this.createNote(args);
          case "update_note":
            return await this.updateNote(args);
          case "delete_note":
            return await this.deleteNote(args);
          case "search_notes":
            return await this.searchNotes(args);
          default:
            throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
      } catch (error) {
        if (error instanceof McpError) {
          throw error;
        }
        throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${error.message}`);
      }
    });
  }

  // API request helper
  async makeApiRequest(method, endpoint, data = null) {
    const config = {
      method,
      url: `${NOTE_API_BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (data) {
      config.data = data;
    }

    try {
      const response = await axios(config);
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`API Error: ${error.response.status} - ${error.response.data.message || error.response.statusText}`);
      } else if (error.request) {
        throw new Error('Network Error: Could not connect to notes API');
      } else {
        throw new Error(`Request Error: ${error.message}`);
      }
    }
  }

  async getNotes(args) {
    const { limit } = args;
    let endpoint = '';
    const params = new URLSearchParams();

    if (limit) {
      params.append('limit', limit.toString());
    }

    if (params.toString()) {
      endpoint += `?${params.toString()}`;
    }

    const notes = await this.makeApiRequest('GET', `/${endpoint}`);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(notes, null, 2),
        },
      ],
    };
  }

  async createNote(args) {
    const { title, content } = args;
    const noteData = { title, content };

    const newNote = await this.makeApiRequest('POST', '/', noteData);
    return {
      content: [
        {
          type: "text",
          text: `Note created:\n${JSON.stringify(newNote, null, 2)}`,
        },
      ],
    };
  }

  async updateNote(args) {
    const { id, ...updateData } = args;

    const updatedNote = await this.makeApiRequest('PUT', `/${id}`, updateData);
    return {
      content: [
        {
          type: "text",
          text: `Note updated:\n${JSON.stringify(updatedNote, null, 2)}`,
        },
      ],
    };
  }

  async deleteNote(args) {
    const { id } = args;

    await this.makeApiRequest('DELETE', `/${id}`);
    return {
      content: [
        {
          type: "text",
          text: `Note with ID ${id} deleted.`,
        },
      ],
    };
  }

  async searchNotes(args) {
    const { query } = args;
    const params = new URLSearchParams({ q: query });

    const results = await this.makeApiRequest('GET', `/search?${params.toString()}`);
    return {
      content: [
        {
          type: "text",
          text: `Search results:\n${JSON.stringify(results, null, 2)}`,
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Notes MCP server running on stdio");
  }
}

const server = new NotesMCPServer();
server.run().catch(console.error);
