import MemberSidebar from "@/components/MemberSidebar";

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <MemberSidebar />
      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}
