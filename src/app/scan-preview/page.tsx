import { HouseWindow } from "@/components/software/HouseWindow";

export const metadata = { title: "Scan preview", robots: { index: false } };

export default function Page() {
  return (
    <div className="ground-wash py-10 md:py-14">
      <div className="mx-auto max-w-(--container-wide) md:px-6">
        <HouseWindow />
      </div>
    </div>
  );
}
