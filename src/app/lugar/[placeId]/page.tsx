import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceDetailsScreen } from "@/modules/places/presentation/screens/PlaceDetailsScreen";

export const metadata: Metadata = { title: "Lugar" };

interface PlacePageProps {
  readonly params: Promise<{ readonly placeId: string }>;
}

export default async function Page({ params }: PlacePageProps): Promise<React.JSX.Element> {
  const { placeId } = await params;
  if (!/^(node|way|relation)-\d{1,15}$/.test(placeId)) {
    notFound();
  }
  return <PlaceDetailsScreen placeId={placeId} />;
}
