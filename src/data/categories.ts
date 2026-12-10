export const categoryNames = [
	"Humanity & Civilization",
	"Philosophy & Ideas",
	"Society & Culture",
	"Technology & The Future",
	"Personal Reflections",
	"History & Knowledge",
] as const;

export const categories = categoryNames.map((name) => ({ name }));
