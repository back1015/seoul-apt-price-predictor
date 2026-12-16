(() => {
    let saved;
    try {
        saved = localStorage.getItem("theme");
    } catch {
        // 저장소 접근이 막힌 경우 기기 설정을 따릅니다.
    }
    const dark =
        saved === "dark" ||
        (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
})();
