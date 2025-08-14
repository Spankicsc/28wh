import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface CategoryNavProps {
  className?: string;
}

export default function CategoryNav({ className }: CategoryNavProps) {
  const [location] = useLocation();
  
  const categories = [
    { name: "Todas", path: "/", count: 12 },
    { name: "Salud", path: "/categoria/Salud", count: 5 },
    { name: "Industria", path: "/categoria/Industria", count: 2 },
    { name: "Liderazgo", path: "/categoria/Liderazgo", count: 1 },
    { name: "Empresa", path: "/categoria/Empresa", count: 1 },
    { name: "Cultura", path: "/categoria/Cultura", count: 1 },
    { name: "Empoderamiento", path: "/categoria/Empoderamiento", count: 1 },
    { name: "Ciencia", path: "/categoria/Ciencia", count: 1 },
  ];

  return (
    <nav className={cn("w-full", className)}>
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-lg font-heading font-semibold text-magazine-gray-900 mb-4">
            Explora por Categoría
          </h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => {
              const isActive = location === category.path || 
                              (category.path === "/" && location === "/");
              
              return (
                <Link
                  key={category.name}
                  href={category.path}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border",
                    isActive
                      ? "bg-primary text-white border-primary shadow-md"
                      : "bg-white text-magazine-neutral border-magazine-gray-200 hover:bg-primary/5 hover:border-primary/20 hover:text-primary"
                  )}
                  data-testid={`link-category-${category.name.toLowerCase()}`}
                >
                  <span>{category.name}</span>
                  <span className={cn(
                    "px-2 py-1 rounded-full text-xs",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-magazine-gray-100 text-magazine-neutral"
                  )}>
                    {category.count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}