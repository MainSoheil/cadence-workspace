"use client";
// Client store: React context + reducer. Mutations persist to localStorage so
// the demo survives reloads. When the backend lands, these actions become
// service calls (see lib/services.js) and the reducer keeps server responses.
import { createContext, useContext, useEffect, useMemo, useReducer, useCallback } from "react";
import { users as seedUsers, projects as seedProjects, issues as seedIssues, notifications as seedNotifications } from "./data";
import { uid } from "./utils";

const StoreContext = createContext(null);
const KEY = "cadence-state-v1";

const initial = {
  session: null, users: seedUsers, projects: seedProjects, issues: seedIssues,
  notifications: seedNotifications, focus: {}, toasts: [], hydrated: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "hydrate": return { ...state, ...action.payload, hydrated: true };
    case "signIn": return { ...state, session: action.user };
    case "signOut": return { ...state, session: null };
    case "updateProfile": return { ...state, session: { ...state.session, ...action.patch },
      users: state.users.map(u=>u.id===state.session?.id ? { ...u, ...action.patch } : u) };
    case "addProject": return { ...state, projects: [action.project, ...state.projects] };
    case "updateProject": return { ...state, projects: state.projects.map(p=>p.id===action.id ? { ...p, ...action.patch } : p) };
    case "archiveProject": return { ...state, projects: state.projects.filter(p=>p.id!==action.id) };
    case "addIssue": return { ...state, issues: [action.issue, ...state.issues] };
    case "updateIssue": return { ...state, issues: state.issues.map(i=>i.id===action.id ? { ...i, ...action.patch } : i) };
    case "bulkIssueStatus": return { ...state, issues: state.issues.map(i=>action.ids.includes(i.id) ? { ...i, status: action.status } : i) };
    case "addComment": return { ...state, issues: state.issues.map(i=>i.id===action.issueId
      ? { ...i, comments: [...i.comments, action.comment] } : i) };
    case "markNotification": return { ...state, notifications: state.notifications.map(n=>n.id===action.id ? { ...n, read:true } : n) };
    case "markAllNotifications": return { ...state, notifications: state.notifications.map(n=>({ ...n, read:true })) };
    case "toggleFocus": return { ...state, focus: { ...state.focus, [action.id]: !state.focus[action.id] } };
    case "addUser": return { ...state, users: [...state.users, action.user] };
    case "toast": return { ...state, toasts: [...state.toasts, action.toast] };
    case "dismissToast": return { ...state, toasts: state.toasts.filter(t=>t.id!==action.id) };
    default: return state;
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) dispatch({ type:"hydrate", payload: JSON.parse(raw) });
      else dispatch({ type:"hydrate", payload: {} });
    } catch { dispatch({ type:"hydrate", payload: {} }); }
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { session, projects, issues, notifications, focus, users } = state;
    try { localStorage.setItem(KEY, JSON.stringify({ session, projects, issues, notifications, focus, users })); } catch {}
  }, [state]);

  const toast = useCallback((message, tone="success") => {
    const id = uid("toast");
    dispatch({ type:"toast", toast:{ id, message, tone } });
    setTimeout(()=>dispatch({ type:"dismissToast", id }), 3600);
  }, []);

  const value = useMemo(()=>({ state, dispatch, toast,
    userById: (id)=>state.users.find(u=>u.id===id),
    projectById: (id)=>state.projects.find(p=>p.id===id),
    unread: state.notifications.filter(n=>!n.read).length,
  }), [state, toast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
