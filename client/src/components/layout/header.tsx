import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Menu, User, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";
import type { User as UserType, Article } from "@shared/schema";
import logoRosa from "@assets/logo-rosa_1755209696436.png";

export default function Header() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [location] = useLocation();

  // Fetch latest articles for the news ticker
  const { data: latestArticles } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
    select: (data) => data?.slice(0, 5) || [], // Get only the 5 most recent articles
  });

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
    <header className="bg-white shadow-md sticky top-0 z-50">
      {/* News ticker */}
      {latestArticles && latestArticles.length > 0 && (
        <div className="bg-primary text-white py-2 overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="flex items-center">
              <span className="text-sm font-medium mr-4 bg-white text-primary px-3 py-1 rounded-full">
                {t.latest_news}
              </span>
              <div className="flex-1 overflow-hidden">
                <div className="animate-scroll flex whitespace-nowrap">
                  {latestArticles.map((article, index) => (
                    <span 
                      key={article.id} 
                      className="text-sm mr-12 cursor-pointer hover:text-gray-200 transition-colors"
                      onClick={() => window.location.href = `/article/${article.id}`}
                    >
                      {article.title}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="container mx-auto px-4">
        <nav className="flex items-center justify-between py-4">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <button 
              onClick={() => window.location.href = "/"}
              className="flex items-center space-x-3 text-2xl font-heading font-bold text-primary hover:opacity-80 transition-opacity"
              data-testid="button-logo"
            >
              <img 
                src={logoRosa} 
                alt="28WH News Logo" 
                className="w-10 h-10"
              />
              <span>28WH <span className="text-secondary">.news</span></span>
            </button>
            
            {/* Desktop Navigation - Categories - Disabled */}
            {/* <div className="hidden lg:flex space-x-4">
              {categories.slice(0, 5).map((category) => {
                const isActive = location === category.path || 
                                (category.path === "/" && location === "/");
                
                return (
                  <Link
                    key={category.name}
                    href={category.path}
                    className={cn(
                      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition-all",
                      isActive
                        ? "bg-primary text-white"
                        : "text-magazine-gray-900 hover:text-primary hover:bg-primary/5"
                    )}
                    data-testid={`link-category-${category.name.toLowerCase()}`}
                  >
                    <span>{category.name}</span>
                    <span className={cn(
                      "px-1.5 py-0.5 rounded-full text-xs",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-magazine-gray-100 text-magazine-neutral"
                    )}>
                      {category.count}
                    </span>
                  </Link>
                );
              })}
            </div> */}
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <div className="hidden lg:block">
              <LanguageSelector />
            </div>
            
            {/* Search */}
            <div className="hidden lg:flex items-center bg-magazine-gray-100 rounded-full px-4 py-2">
              <Search className="w-4 h-4 text-magazine-neutral mr-2" />
              <Input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-sm w-48 p-0 focus-visible:ring-0"
                data-testid="input-search"
              />
            </div>
            
            {/* Auth Section */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full" data-testid="button-user-menu">
                    {(user as any) && (user as any).profileImageUrl ? (
                      <img 
                        src={(user as any).profileImageUrl || ''} 
                        alt="Profile" 
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full magazine-gradient rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      {user && (user as any).firstName && (
                        <p className="font-medium">{(user as any).firstName} {(user as any).lastName || ''}</p>
                      )}
                      {user && (user as any).email && (
                        <p className="w-[200px] truncate text-sm text-muted-foreground">
                          {(user as any).email}
                        </p>
                      )}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => window.location.href = "/admin"}
                    data-testid="button-admin"
                  >
                    <User className="mr-2 h-4 w-4" />
                    <span>{t.admin}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => window.location.href = "/api/logout"}
                    data-testid="button-logout"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{t.logout}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="magazine-gradient text-white px-6 py-2 rounded-full font-medium hover:shadow-lg transition-all"
                data-testid="button-login"
              >
                {t.login}
              </Button>
            )}
            
            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" className="md:hidden" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px]">
                <div className="flex flex-col space-y-4 mt-8">
                  {/* Mobile Language Selector */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Idioma:</span>
                    <LanguageSelector />
                  </div>
                  
                  {/* Mobile Search */}
                  <div className="flex items-center bg-magazine-gray-100 rounded-full px-4 py-2">
                    <Search className="w-4 h-4 text-magazine-neutral mr-2" />
                    <Input
                      type="text"
                      placeholder={t.searchPlaceholder}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent border-none outline-none text-sm p-0 focus-visible:ring-0"
                      data-testid="input-search-mobile"
                    />
                  </div>
                  
                  {/* Mobile Navigation - Categories */}
                  {categories.map((category) => (
                    <Link
                      key={category.name}
                      href={category.path}
                      className="text-magazine-gray-900 hover:text-primary transition-colors font-medium py-2 flex items-center justify-between"
                      data-testid={`link-mobile-${category.name.toLowerCase()}`}
                    >
                      <span>{category.name}</span>
                      <span className="px-2 py-1 bg-magazine-gray-100 text-magazine-neutral rounded-full text-xs">
                        {category.count}
                      </span>
                    </Link>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </div>
    </header>
  );
}
