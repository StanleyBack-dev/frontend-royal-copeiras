import { BrandMark, BrandWordmark } from "../components/layout/BrandLogo";
import { Spinner } from "../design-system";

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-12 bg-gradient-to-br from-chrome-top to-chrome px-6">
      <div className="flex flex-col items-center gap-5">
        <BrandMark className="size-20" />
        <BrandWordmark className="scale-150 items-center pt-2 text-center" />
      </div>
      <Spinner className="text-brand" label="Carregando informações" />
    </div>
  );
}
