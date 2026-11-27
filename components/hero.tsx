import Image from "next/image";
import { ButtonLink } from "./ui/button-link";
import { BadgeLink } from "./ui/badgelink";
import type { HeroContent } from "@/types/payload";

interface HeroProps {
  content?: HeroContent;
}

// Default content for fallback
const defaultContent: HeroContent = {
  badge: "Unidos pela Voz!",
  badgeText: "Junte-se à força dos Radialistas",
  title: "Fortaleça sua voz. Fortaleça sua categoria.",
  description:
    "O Sindicato dos Radialistas é mais do que uma entidade: é o eco da sua dignidade profissional. Ao se sindicalizar, você defende seus direitos, amplia sua representatividade e fortalece quem dá vida ao som do Brasil.",
  primaryButtonText: "Ver benefícios",
  primaryButtonHref: "/servicos",
  secondaryButtonText: "Sindicalize-se agora",
  secondaryButtonHref: "/sindicalize-se",
  imageUrl: "/hero.jpeg",
  imageAlt: "Radialista em estúdio de rádio",
};

export default function Hero({ content }: HeroProps) {
  const data = content || defaultContent;

  return (
    <section className="relative overflow-hidden bg-primary py-16 lg:min-h-[720px] lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <div className="lg:flex lg:items-center lg:gap-12">
          <div className="flex flex-col items-start lg:w-1/2 lg:max-w-xl">
            <BadgeLink
              href={data.secondaryButtonHref}
              label={data.badge || "Unidos pela Voz!"}
              text={data.badgeText || "Junte-se à força dos Radialistas"}
            />

            <h1 className="mt-4 text-display-md font-semibold text-primary md:text-display-lg lg:text-display-xl">
              {data.title}
            </h1>

            <p className="mt-4 text-lg text-secondary md:mt-6 md:text-xl">
              {data.description}
            </p>

            <div className="mt-8 flex w-full flex-col-reverse items-stretch gap-3 md:mt-12 md:flex-row md:items-start">
              <ButtonLink href={data.primaryButtonHref} variant="outline">
                {data.primaryButtonText}
              </ButtonLink>
              <ButtonLink href={data.secondaryButtonHref}>
                {data.secondaryButtonText}
              </ButtonLink>
            </div>
          </div>

          {/* Imagem com efeito diagonal */}
          <div className="relative mt-16 h-70 w-full md:h-96 lg:mt-0 lg:h-148 lg:w-1/2">
            <Image
              className="size-full object-cover lg:[clip-path:polygon(10%_0%,_100%_0%,_100%_100%,_0%_100%)]"
              src={data.imageUrl}
              alt={data.imageAlt}
              fill
              preload
              sizes="(min-width: 1280px) 584px, (min-width: 1024px) 50vw, 100vw"
              unoptimized={data.imageUrl.startsWith('http')}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
