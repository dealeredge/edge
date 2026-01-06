export function stringAvatar(name) {
    if (!name) {
        return null;
    }
    const parts = name.split(" ");
    const first = parts[0]?.[0]?.toUpperCase() || "";
    const second = parts[1]?.[0]?.toUpperCase() || "";
    return {
        children: `${first}${second}`,
    };
}
// Export role utilities
export * from "./role-utils";
