import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import App from "./App";
import {
  getTasks,
  createTask,
  completeTask,
  deleteTask,
} from "./services/taskService";

vi.mock("./services/taskService", () => ({
  getTasks: vi.fn(),
  createTask: vi.fn(),
  completeTask: vi.fn(),
  deleteTask: vi.fn(),
}));

describe("App", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getTasks.mockResolvedValue([]);
  });

  it("muestra el gestor sin tareas", async () => {
    render(<App />);

    expect(screen.getByText("Gestor de tareas")).toBeInTheDocument();

    await waitFor(() => {
      expect(getTasks).toHaveBeenCalled();
    });

    expect(
      screen.getByText("No hay tareas registradas.")
    ).toBeInTheDocument();
  });

  it("muestra las tareas existentes", async () => {
    getTasks.mockResolvedValue([
      { id: 1, title: "Estudiar DevOps", completed: false },
    ]);

    render(<App />);

    expect(
      await screen.findByText("Estudiar DevOps")
    ).toBeInTheDocument();
  });

  it("permite crear una tarea", async () => {
    createTask.mockResolvedValue({
      id: 1,
      title: "Configurar Jenkins",
      completed: false,
    });

    const user = userEvent.setup();

    render(<App />);

    await user.type(
      screen.getByLabelText("Nueva tarea"),
      "Configurar Jenkins"
    );

    await user.click(
      screen.getByRole("button", { name: "Agregar" })
    );

    expect(
      await screen.findByText("Configurar Jenkins")
    ).toBeInTheDocument();

    expect(createTask).toHaveBeenCalledWith("Configurar Jenkins");
    expect(screen.getByLabelText("Nueva tarea")).toHaveValue("");
  });

  it("no permite crear una tarea vacía", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getByRole("button", { name: "Agregar" })
    );

    expect(createTask).not.toHaveBeenCalled();
  });

  it("permite completar una tarea", async () => {
    getTasks.mockResolvedValue([
      { id: 1, title: "Instalar Docker", completed: false },
    ]);

    completeTask.mockResolvedValue({
      id: 1,
      title: "Instalar Docker",
      completed: true,
    });

    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Instalar Docker");

    await user.click(
      screen.getByRole("button", { name: "Completar" })
    );

    await waitFor(() => {
      expect(screen.getByText("Instalar Docker")).toHaveClass("completed");
    });

    expect(completeTask).toHaveBeenCalledWith(1);

    expect(
      screen.getByRole("button", { name: "Completar" })
    ).toBeDisabled();
  });

  it("permite eliminar una tarea", async () => {
    getTasks.mockResolvedValue([
      { id: 1, title: "Tarea temporal", completed: false },
    ]);

    deleteTask.mockResolvedValue({
      message: "Tarea eliminada",
    });

    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Tarea temporal");

    await user.click(
      screen.getByRole("button", { name: "Eliminar" })
    );

    await waitFor(() => {
      expect(
        screen.queryByText("Tarea temporal")
      ).not.toBeInTheDocument();
    });

    expect(deleteTask).toHaveBeenCalledWith(1);
  });

  it("muestra un error de conexión", async () => {
    getTasks.mockRejectedValue(new Error("Error de conexión"));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo conectar con el servidor"
    );
  });

  it("muestra un error al crear una tarea", async () => {
    createTask.mockRejectedValue(new Error("Error"));

    const user = userEvent.setup();

    render(<App />);

    await user.type(
      screen.getByLabelText("Nueva tarea"),
      "Nueva tarea"
    );

    await user.click(
      screen.getByRole("button", { name: "Agregar" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo crear la tarea"
    );
  });

  it("muestra un error al completar una tarea", async () => {
    getTasks.mockResolvedValue([
      { id: 1, title: "Tarea pendiente", completed: false },
    ]);

    completeTask.mockRejectedValue(new Error("Error"));

    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Tarea pendiente");

    await user.click(
      screen.getByRole("button", { name: "Completar" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo completar la tarea"
    );
  });

  it("muestra un error al eliminar una tarea", async () => {
    getTasks.mockResolvedValue([
      { id: 1, title: "Tarea pendiente", completed: false },
    ]);

    deleteTask.mockRejectedValue(new Error("Error"));

    const user = userEvent.setup();

    render(<App />);

    await screen.findByText("Tarea pendiente");

    await user.click(
      screen.getByRole("button", { name: "Eliminar" })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo eliminar la tarea"
    );
  });
});