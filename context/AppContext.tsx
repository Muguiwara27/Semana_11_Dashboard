"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProjectStatus = "active" | "paused" | "completed";
export type MemberRole = "admin" | "developer" | "designer" | "manager" | "qa";
export type TaskStatus = "todo" | "in-progress" | "done" | "blocked";
export type TaskPriority = "low" | "medium" | "high" | "critical";

export interface Project {
  projectId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  teamMembers: string[]; // userId[]
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface TeamMember {
  userId: string;
  role: MemberRole;
  name: string;
  email: string;
  position: string;
  birthdate: string;
  phone: string;
  projectId: string;
  isActive: boolean;
}

export interface Task {
  taskId: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string;
  deadline: string;
  createdAt: string;
}

export interface AppSettings {
  appName: string;
  language: string;
  timezone: string;
  notificationsEnabled: boolean;
  theme: "dark" | "light";
  itemsPerPage: number;
  autoSaveInterval: number;
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const SEED_MEMBERS: TeamMember[] = [
  {
    userId: "u001",
    role: "manager",
    name: "Carlos Mendoza",
    email: "carlos.mendoza@empresa.com",
    position: "Project Manager",
    birthdate: "1990-03-15",
    phone: "+51 987 654 321",
    projectId: "p001",
    isActive: true,
  },
  {
    userId: "u002",
    role: "developer",
    name: "Ana Torres",
    email: "ana.torres@empresa.com",
    position: "Senior Developer",
    birthdate: "1993-07-22",
    phone: "+51 912 345 678",
    projectId: "p001",
    isActive: true,
  },
  {
    userId: "u003",
    role: "designer",
    name: "Luis Paredes",
    email: "luis.paredes@empresa.com",
    position: "UI/UX Designer",
    birthdate: "1995-11-08",
    phone: "+51 945 678 901",
    projectId: "p002",
    isActive: true,
  },
  {
    userId: "u004",
    role: "developer",
    name: "María Silva",
    email: "maria.silva@empresa.com",
    position: "Backend Developer",
    birthdate: "1991-05-30",
    phone: "+51 923 456 789",
    projectId: "p002",
    isActive: false,
  },
  {
    userId: "u005",
    role: "qa",
    name: "Roberto Chávez",
    email: "roberto.chavez@empresa.com",
    position: "QA Engineer",
    birthdate: "1988-09-14",
    phone: "+51 967 890 123",
    projectId: "p003",
    isActive: true,
  },
  {
    userId: "u006",
    role: "admin",
    name: "Sofía Ramos",
    email: "sofia.ramos@empresa.com",
    position: "Tech Lead",
    birthdate: "1987-01-25",
    phone: "+51 934 567 890",
    projectId: "p001",
    isActive: true,
  },
];

const SEED_PROJECTS: Project[] = [
  {
    projectId: "p001",
    name: "Portal Corporativo",
    description:
      "Desarrollo del nuevo portal web corporativo con autenticación SSO y dashboard ejecutivo.",
    status: "active",
    teamMembers: ["u001", "u002", "u006"],
    startDate: "2025-01-10",
    endDate: "2025-07-31",
    createdAt: "2025-01-05",
  },
  {
    projectId: "p002",
    name: "App Móvil Clientes",
    description:
      "Aplicación móvil React Native para gestión de pedidos y seguimiento de clientes.",
    status: "active",
    teamMembers: ["u003", "u004"],
    startDate: "2025-02-01",
    endDate: "2025-09-30",
    createdAt: "2025-01-20",
  },
  {
    projectId: "p003",
    name: "API Microservicios",
    description:
      "Migración de arquitectura monolítica a microservicios con Docker y Kubernetes.",
    status: "paused",
    teamMembers: ["u005"],
    startDate: "2024-11-01",
    endDate: "2025-06-30",
    createdAt: "2024-10-15",
  },
  {
    projectId: "p004",
    name: "Sistema BI",
    description:
      "Implementación de Business Intelligence con Power BI y data warehouse.",
    status: "completed",
    teamMembers: [],
    startDate: "2024-06-01",
    endDate: "2024-12-31",
    createdAt: "2024-05-20",
  },
];

const SEED_TASKS: Task[] = [
  {
    taskId: "t001",
    description: "Diseñar wireframes del portal de inicio de sesión",
    projectId: "p001",
    status: "done",
    priority: "high",
    userId: "u003",
    deadline: "2025-02-15",
    createdAt: "2025-01-12",
  },
  {
    taskId: "t002",
    description: "Implementar autenticación OAuth2 con Google",
    projectId: "p001",
    status: "in-progress",
    priority: "critical",
    userId: "u002",
    deadline: "2025-06-10",
    createdAt: "2025-01-20",
  },
  {
    taskId: "t003",
    description: "Configurar pipeline de CI/CD en GitHub Actions",
    projectId: "p001",
    status: "todo",
    priority: "medium",
    userId: "u006",
    deadline: "2025-06-30",
    createdAt: "2025-02-01",
  },
  {
    taskId: "t004",
    description: "Desarrollar módulo de perfil de usuario",
    projectId: "p002",
    status: "in-progress",
    priority: "high",
    userId: "u004",
    deadline: "2025-05-20",
    createdAt: "2025-02-10",
  },
  {
    taskId: "t005",
    description: "Crear pruebas unitarias para servicios REST",
    projectId: "p003",
    status: "blocked",
    priority: "medium",
    userId: "u005",
    deadline: "2025-06-15",
    createdAt: "2025-02-15",
  },
  {
    taskId: "t006",
    description: "Integrar pasarela de pagos Culqi",
    projectId: "p002",
    status: "todo",
    priority: "critical",
    userId: "u002",
    deadline: "2025-07-01",
    createdAt: "2025-03-01",
  },
  {
    taskId: "t007",
    description: "Documentar API con Swagger/OpenAPI",
    projectId: "p003",
    status: "todo",
    priority: "low",
    userId: "u001",
    deadline: "2025-07-15",
    createdAt: "2025-03-05",
  },
  {
    taskId: "t008",
    description: "Optimizar consultas de base de datos",
    projectId: "p001",
    status: "in-progress",
    priority: "high",
    userId: "u006",
    deadline: "2025-06-20",
    createdAt: "2025-03-10",
  },
  {
    taskId: "t009",
    description: "Implementar notificaciones push",
    projectId: "p002",
    status: "todo",
    priority: "medium",
    userId: "u003",
    deadline: "2025-08-01",
    createdAt: "2025-03-15",
  },
  {
    taskId: "t010",
    description: "Revisión de seguridad y pentesting",
    projectId: "p001",
    status: "todo",
    priority: "critical",
    userId: "u005",
    deadline: "2025-07-20",
    createdAt: "2025-03-20",
  },
];

const SEED_SETTINGS: AppSettings = {
  appName: "ProjectHub",
  language: "es",
  timezone: "America/Lima",
  notificationsEnabled: true,
  theme: "dark",
  itemsPerPage: 8,
  autoSaveInterval: 30,
};

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextType {
  projects: Project[];
  members: TeamMember[];
  tasks: Task[];
  settings: AppSettings;
  addProject: (p: Omit<Project, "projectId" | "createdAt">) => void;
  updateProject: (id: string, p: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addMember: (m: Omit<TeamMember, "userId">) => void;
  updateMember: (id: string, m: Partial<TeamMember>) => void;
  deleteMember: (id: string) => void;
  addTask: (t: Omit<Task, "taskId" | "createdAt">) => void;
  updateTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  updateSettings: (s: Partial<AppSettings>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function generateId(prefix: string): string {
  return `${prefix}${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [members, setMembers] = useState<TeamMember[]>(SEED_MEMBERS);
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [settings, setSettings] = useState<AppSettings>(SEED_SETTINGS);

  const addProject = useCallback(
    (p: Omit<Project, "projectId" | "createdAt">) => {
      setProjects((prev) => [
        ...prev,
        {
          ...p,
          projectId: generateId("p"),
          createdAt: new Date().toISOString().slice(0, 10),
        },
      ]);
    },
    []
  );

  const updateProject = useCallback((id: string, p: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((item) => (item.projectId === id ? { ...item, ...p } : item))
    );
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((item) => item.projectId !== id));
  }, []);

  const addMember = useCallback((m: Omit<TeamMember, "userId">) => {
    setMembers((prev) => [
      ...prev,
      { ...m, userId: generateId("u") },
    ]);
  }, []);

  const updateMember = useCallback((id: string, m: Partial<TeamMember>) => {
    setMembers((prev) =>
      prev.map((item) => (item.userId === id ? { ...item, ...m } : item))
    );
  }, []);

  const deleteMember = useCallback((id: string) => {
    setMembers((prev) => prev.filter((item) => item.userId !== id));
  }, []);

  const addTask = useCallback((t: Omit<Task, "taskId" | "createdAt">) => {
    setTasks((prev) => [
      ...prev,
      {
        ...t,
        taskId: generateId("t"),
        createdAt: new Date().toISOString().slice(0, 10),
      },
    ]);
  }, []);

  const updateTask = useCallback((id: string, t: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((item) => (item.taskId === id ? { ...item, ...t } : item))
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((item) => item.taskId !== id));
  }, []);

  const updateSettings = useCallback((s: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...s }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        projects,
        members,
        tasks,
        settings,
        addProject,
        updateProject,
        deleteProject,
        addMember,
        updateMember,
        deleteMember,
        addTask,
        updateTask,
        deleteTask,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
