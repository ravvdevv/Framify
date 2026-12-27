"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useFiltersStore } from "@/providers/filters-store-provider";
import { useImagesStore } from "@/providers/images-store-provider";
import Link from "next/link";
import { Filters } from "./filters";
import { Camera, Download } from "lucide-react";
import domtoimage from "dom-to-image";
import { Preview } from "./preview";
import { AxolotlStickers } from "./axolotl-stickers";
import { CatStickers } from "./cat-stickers";
import { PandaStickers } from "./panda-stickers";
import { Zhongli } from "./zhongli";
import { Jet } from "./jet";
import { Justine } from "./justine";
import { Sage } from "./sage";
import { Reyna } from "./reyna";

const STICKER_EXPORT_MIN_HEIGHT = 440;

export const Editor = () => {
  const { photostrip, background, filter, dateEnabled, stickers } =
    useFiltersStore((store) => store);
  const { images } = useImagesStore((store) => store);
  const elementRef = useRef<HTMLDivElement>(null);

  const downloadImage = async () => {
    const element = elementRef.current;
    if (!element) return;

    const loadingIndicator = document.createElement("div");
    loadingIndicator.textContent = "Generating image...";
    loadingIndicator.style.position = "fixed";
    loadingIndicator.style.top = "50%";
    loadingIndicator.style.left = "50%";
    loadingIndicator.style.transform = "translate(-50%, -50%)";
    loadingIndicator.style.padding = "10px";
    loadingIndicator.style.backgroundColor = "rgba(0,0,0,0.7)";
    loadingIndicator.style.color = "white";
    loadingIndicator.style.borderRadius = "5px";
    loadingIndicator.style.zIndex = "9999";
    document.body.appendChild(loadingIndicator);

    const originalMinHeight = element.style.minHeight;

    try {
      await document.fonts.ready;

      // The sticker overlays are absolutely positioned, so they do not
      // contribute to the photostrip's natural height. With one photo,
      // stickers near top-96 can extend beyond the node captured by dom-to-image.
      if (stickers) {
        const paddingBottom =
          Number.parseFloat(getComputedStyle(element).paddingBottom) || 0;
        const highestStickerBottom = Array.from(
          element.querySelectorAll("img"),
        )
          .filter(
            (img) =>
              img.offsetParent === element &&
              getComputedStyle(img).top !== "auto",
          )
          .reduce(
            (maxBottom, img) =>
              Math.max(maxBottom, img.offsetTop + img.offsetHeight + paddingBottom),
            STICKER_EXPORT_MIN_HEIGHT,
          );

        element.style.minHeight = `${Math.max(
          element.scrollHeight,
          highestStickerBottom,
        )}px`;

        // Allow layout to settle before measuring and rasterizing the element.
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
      }

      const dataUrl = await domtoimage.toPng(element, {
        bgcolor: background,
        quality: 1,
      });

      const link = document.createElement("a");
      link.download = "framify-photostrip.png";
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      console.log("Image download initiated successfully");
    } catch (error) {
      console.error("Error generating image:", error);
      alert(
        "Failed to generate image. Please refresh your page or use a different browser.",
      );
    } finally {
      element.style.minHeight = originalMinHeight;
      if (loadingIndicator.parentNode) {
        loadingIndicator.parentNode.removeChild(loadingIndicator);
      }
    }
  };

  const getInsetShadow = (backgroundColor: string) => {
    return `inset 0px 0px 15px 0px ${backgroundColor}`;
  };

  if (images.length === 0) {
    return (
      <div className="space-y-3 rounded-xl border border-black p-5">
        <p className="md:text-2xl">Take a picture first!</p>
        <Button asChild className="w-full md:text-xl">
          <Link href="/camera">Camera</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-10 md:flex-row">
      <div className={cn("order-2 self-center md:order-1 md:-rotate-2")}>
        <div
          ref={elementRef}
          className="relative mx-auto w-fit p-6"
          style={{ backgroundColor: background }}
        >
          <div
            className="grid gap-4 rounded p-4"
            style={{
              backgroundColor: photostrip,
              boxShadow: getInsetShadow(background),
            }}
          >
            {images.slice(0, 3).map((image, index) => (
              <div key={index} className="relative h-[180px] w-[240px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt=""
                  className={cn(
                    "absolute mx-auto h-full w-full rounded object-cover",
                    filter,
                  )}
                />
              </div>
            ))}
            {dateEnabled && (
              <p className="font-stix-two-text bg-white text-center">
                {new Date().toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
          {stickers === "axolotl" && <AxolotlStickers />}
          {stickers === "cat" && <CatStickers />}
          {stickers === "panda" && <PandaStickers />}
          {stickers === "zhongli" && <Zhongli />}
          {stickers === "jet" && <Jet />}
          {stickers === "justine" && <Justine />}
          {stickers === "sage" && <Sage />}
          {stickers === "reyna" && <Reyna />}
        </div>
      </div>
      <Filters />
      <div className="order-3 flex flex-col gap-3 self-center">
        <Preview
          background={background}
          filter={filter}
          getInsetShadow={getInsetShadow}
          images={images}
          photostrip={photostrip}
          dateEnabled={dateEnabled}
          stickers={stickers}
        />

        <Button
          onClick={downloadImage}
          className="bg-primary px-8 py-6 text-xl font-bold"
        >
          <Download /> Download Photostrip
        </Button>
        <Button
          asChild
          variant="destructive"
          className="px-8 py-6 text-xl font-bold"
        >
          <Link href="/camera">
            <Camera /> Retake Photo
          </Link>
        </Button>
      </div>
    </div>
  );
};
