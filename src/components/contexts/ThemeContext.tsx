import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type ThemeContextType = {
	isDarkMode: boolean;
	toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
	// Check localStorage first, fallback to user's system preference
	const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
		const savedTheme = localStorage.getItem("app-theme");
		if (savedTheme) {
			return savedTheme === "dark";
		}
		return window.matchMedia("(prefers-color-scheme: dark)").matches;
	});

	// Whenever the theme changes, save it to localStorage and update the HTML tag
	useEffect(() => {
		localStorage.setItem("app-theme", isDarkMode ? "dark" : "light");

		// Optional: Adds a global 'dark' class to the HTML tag if you ever want to use standard Tailwind dark mode classes (like dark:bg-slate-900)
		if (isDarkMode) {
			document.documentElement.classList.add("dark");
		} else {
			document.documentElement.classList.remove("dark");
		}
	}, [isDarkMode]);

	const toggleTheme = () => setIsDarkMode((prev) => !prev);

	return <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>{children}</ThemeContext.Provider>;
}

// Custom hook so you can grab the theme anywhere instantly
export function useTheme() {
	const context = useContext(ThemeContext);
	if (context === undefined) {
		throw new Error("useTheme must be used within a ThemeProvider");
	}
	return context;
}
