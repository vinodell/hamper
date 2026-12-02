type PlotCategory = "ИЖС" | "Дачка";

export interface PlotPhoto {
  src: string;
  smallSrc?: string;
  width?: number;
  height?: number;
  alt: string;
}

export interface IndividualPlotDetails {
  title?: string;
  category?: PlotCategory;
  photos: PlotPhoto[];
}

/**
 * Metadata for individual plots, keyed by their exact ID from the admin panel.
 * Photos in public/ should use paths relative to the site base, e.g.
 * "images/plots/2-01/01.webp". Absolute https URLs are also supported.
 * No category or photographs are assumed when a plot has no entry here.
 */
export const individualPlots: Readonly<
  Partial<Record<string, IndividualPlotDetails>>
> = {
  "2-01": {
    title: "Ильичево",
    photos: [
      {
        src: "images/ilichevo/main-1280.webp",
        smallSrc: "images/ilichevo/main-640.webp",
        width: 1280,
        height: 720,
        alt: "Участок 2-01 в Ильичево — главный вид",
      },
      {
        src: "images/ilichevo/photo-01-1280.webp",
        smallSrc: "images/ilichevo/photo-01-640.webp",
        width: 1280,
        height: 720,
        alt: "Участок 2-01 в Ильичево — фотография 2",
      },
      {
        src: "images/ilichevo/photo-02-1280.webp",
        smallSrc: "images/ilichevo/photo-02-640.webp",
        width: 1280,
        height: 720,
        alt: "Участок 2-01 в Ильичево — фотография 3",
      },
      {
        src: "images/ilichevo/photo-03-1280.webp",
        smallSrc: "images/ilichevo/photo-03-640.webp",
        width: 1280,
        height: 720,
        alt: "Участок 2-01 в Ильичево — фотография 4",
      },
      {
        src: "images/ilichevo/photo-04-1280.webp",
        smallSrc: "images/ilichevo/photo-04-640.webp",
        width: 1280,
        height: 720,
        alt: "Участок 2-01 в Ильичево — фотография 5",
      },
      {
        src: "images/ilichevo/photo-05-1280.webp",
        smallSrc: "images/ilichevo/photo-05-640.webp",
        width: 960,
        height: 1280,
        alt: "Участок 2-01 в Ильичево — фотография 6",
      },
      {
        src: "images/ilichevo/photo-06-1280.webp",
        smallSrc: "images/ilichevo/photo-06-640.webp",
        width: 1280,
        height: 960,
        alt: "Участок 2-01 в Ильичево — фотография 7",
      },
      {
        src: "images/ilichevo/photo-07-1280.webp",
        smallSrc: "images/ilichevo/photo-07-640.webp",
        width: 1280,
        height: 720,
        alt: "Участок 2-01 в Ильичево — фотография 8",
      },
    ],
  },
};
