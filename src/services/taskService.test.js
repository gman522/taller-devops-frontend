import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getTasks,
  createTask,
  completeTask,
  deleteTask,
} from "./taskService";

describe("taskService", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function mockResponse(data) {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => data,
    });
  }

  it("obtiene la lista de tareas", async () => {
    const tasks = [
      { id: 1, title: "Tarea de prueba", completed: false },
    ];

    mockResponse(tasks);

    expect(await getTasks()).toEqual(tasks);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/tasks"),
      {}
    );
  });

  it("crea una tarea", async () => {
    const task = {
      id: 1,
      title: "Nueva tarea",
      completed: false,
    };

    mockResponse(task);

    expect(await createTask("Nueva tarea")).toEqual(task);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/tasks"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: "Nueva tarea" }),
      }
    );
  });

  it("completa una tarea", async () => {
    const task = {
      id: 1,
      title: "Tarea de prueba",
      completed: true,
    };

    mockResponse(task);

    expect(await completeTask(1)).toEqual(task);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/tasks/1"),
      { method: "PATCH" }
    );
  });

  it("elimina una tarea", async () => {
    mockResponse({ message: "Tarea eliminada" });

    expect(await deleteTask(1)).toEqual({
      message: "Tarea eliminada",
    });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/tasks/1"),
      { method: "DELETE" }
    );
  });

  it("controla los errores HTTP", async () => {
    globalThis.fetch.mockResolvedValue({
      ok: false,
      status: 500,
    });

    await expect(getTasks()).rejects.toThrow("Error HTTP 500");
  });

  it("controla los errores de conexión", async () => {
    globalThis.fetch.mockRejectedValue(
      new Error("Error de conexión")
    );

    await expect(getTasks()).rejects.toThrow("Error de conexión");
  });
});