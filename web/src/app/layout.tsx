import type { Metadata } from "next";
import { Noto_Sans_KR, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
    variable: "--font-noto-sans-kr",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
    variable: "--font-plus-jakarta-sans",
    subsets: ["latin"],
    weight: ["600", "700", "800"],
    display: "swap",
});

export const metadata: Metadata = {
    title: "아파트 시세 예측 계산기",
    description: "국토교통부 실거래가로 학습한 모델이 아파트 예상 거래가를 계산해 드려요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="ko"
            suppressHydrationWarning
            className={`${notoSansKr.variable} ${plusJakartaSans.variable} h-full antialiased`}
        >
            <head>
                {/* eslint-disable-next-line @next/next/no-sync-scripts -- 첫 화면을 그리기 전에 테마를 정해 번쩍임을 막음 */}
                <script src="/theme-init.js"></script>
            </head>
            <body className="min-h-full flex flex-col">{children}</body>
        </html>
    );
}
