import type {
	ExpressiveCodeConfig,
	LicenseConfig,
	NavBarConfig,
	ProfileConfig,
	SiteConfig,
} from "./types/config";

const siteOrigin = "https://11suixing11.github.io";

export const ownerConfig = {
	name: "core",
	handle: "11suixing11",
	bio: "我用 C++ 写题，也给 d&f 算法网写插件。这里记下做项目时遇到的问题，还有最后怎么解决的。",
	githubUrl: "https://github.com/11suixing11",
	siteOrigin,
	siteUrl: `${siteOrigin}/homepage/`,
	avatarUrl: "https://github.com/11suixing11.png",
};

export const siteConfig: SiteConfig = {
	title: `${ownerConfig.name} 的工程笔记`,
	subtitle: ownerConfig.bio,
	lang: "zh_CN",
	themeColor: { hue: 265, fixed: false },
	banner: {
		enable: false,
		src: "assets/images/banner.png",
		position: "top",
		credit: { enable: false, text: "", url: "" },
	},
	toc: { enable: true, depth: 2 },
	favicon: [{ src: "/favicon/cat.svg", sizes: "any" }],
};

export const navBarConfig: NavBarConfig = {
	links: [
		{ name: "首页", url: "/" },
		{ name: "归档", url: "/archive/" },
		{ name: "项目", url: "/projects/" },
		{ name: "关于", url: "/about/" },
	],
};

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/github-avatar.png",
	name: ownerConfig.name,
	handle: ownerConfig.handle,
	bio: ownerConfig.bio,
	links: [{ name: "GitHub", icon: "fa6-brands:github", url: ownerConfig.githubUrl }],
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = { theme: "github-dark" };
