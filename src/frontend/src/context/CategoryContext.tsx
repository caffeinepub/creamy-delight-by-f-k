import { type ReactNode, createContext, useContext, useState } from "react";

const CATEGORIES_KEY = "bakery_categories";
const DEFAULT_CATEGORIES = ["Cakes", "Pastries", "Drinks"];

function loadCategories(): string[] {
  try {
    const stored = localStorage.getItem(CATEGORIES_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

function saveCategories(cats: string[]) {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(cats));
}

interface CategoryContextType {
  categories: string[];
  addCategory: (name: string) => boolean;
  updateCategory: (oldName: string, newName: string) => boolean;
  deleteCategory: (name: string) => void;
}

const CategoryContext = createContext<CategoryContextType | null>(null);

export function CategoryProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<string[]>(loadCategories);

  const addCategory = (name: string): boolean => {
    const trimmed = name.trim();
    if (!trimmed || categories.includes(trimmed)) return false;
    const updated = [...categories, trimmed];
    setCategories(updated);
    saveCategories(updated);
    return true;
  };

  const updateCategory = (oldName: string, newName: string): boolean => {
    const trimmed = newName.trim();
    if (!trimmed || (categories.includes(trimmed) && trimmed !== oldName))
      return false;
    const updated = categories.map((c) => (c === oldName ? trimmed : c));
    setCategories(updated);
    saveCategories(updated);
    return true;
  };

  const deleteCategory = (name: string) => {
    const updated = categories.filter((c) => c !== name);
    setCategories(updated);
    saveCategories(updated);
  };

  return (
    <CategoryContext.Provider
      value={{ categories, addCategory, updateCategory, deleteCategory }}
    >
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  const ctx = useContext(CategoryContext);
  if (!ctx)
    throw new Error("useCategories must be used within CategoryProvider");
  return ctx;
}
