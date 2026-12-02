import { useCallback, useEffect, useId, useMemo, useState } from "react";
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  CarFront,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Fence,
  HousePlus,
  Store,
  GraduationCap,
  MountainSnow,
  type LucideIcon,
  MapPin,
  Plus,
  Navigation,
  Ruler,
  ShoppingBag,
  Trees,
  X,
  Wallet,
  Zap,
} from "lucide-react";
import { OinelovoFooter, OinelovoHeader } from "../components/OinelovoChrome";
import { ProjectDialog } from "../components/ProjectDialog";
import { PlotCarousel } from "../components/PlotCarousel";
import { LoadingIndicator } from "../components/LoadingIndicator";
import { PlotPrice } from "../components/PlotPrice";
import { DomclickLink } from "../components/DomclickLink";
import { MapLocationAction } from "../components/MapLocationAction";
import { PromotionBanner } from "../components/PromotionBanner";
import { Contacts, type ContactRequestKind } from "../sections/Contacts";
import { usePlots } from "../hooks/usePlots";
import { InteractiveMap } from "../interactiveMap";
import { mapZones } from "../interactiveMap/MapZones";
import type { MapZone } from "../interactiveMap/Interactive.types";
import {
  formatPlotNumber,
  infrastructure,
  oinelovoLocation,
  projectPageConfig,
  siteConfig,
  utilities,
  type Plot,
} from "../lib";
import { oinelovoPhotos as photos } from "../data/oinelovoPhotos";
import { summarizePlots } from "../lib/plotSummary";
import { ContactPeople } from "../components/ContactPeople";
import { contactPeople } from "../lib/contactDetails";

import "./Oinelovo.css";

const project = projectPageConfig["oynelovskie-dali"];
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;
// Add the public Yandex Maps collection URL here.
const aboutSectionIcons: Record<string, LucideIcon> = {
  'Внутренняя инфраструктура мини-поселка': HousePlus,
  'Магазины и сервисы': Store,
  'Социальная сфера': GraduationCap,
  'Активный отдых': MountainSnow,
};

const nearbyPlacesMapUrl = 'https://yandex.ru/maps/?um=constructor%3A5756f3882463155f24075d982d9a3493f1310a3146687a974ffe8dd5b9119fd8&source=constructorLink';
const nearbyLeisureDescription =
  'Озера, экотропы, конные клубы и общественные парки в пределах 20-30 мин на машине. Подготовили все в удобном списке через Яндекс.карты';

const plotNumbers = new Map(mapZones.map((zone) => [zone.plotId, zone.number]));
const pluralRules = new Intl.PluralRules("ru-RU");
const parcelWords = {
  one: "участок",
  few: "участка",
  many: "участков",
  other: "участка",
};
const parcelCount = (count: number) =>
  `${count} ${parcelWords[pluralRules.select(count) as keyof typeof parcelWords]}`;
const mapHref = `https://yandex.ru/maps/?text=${encodeURIComponent(`${project.title}, Ленинградская область`)}`;
const regionalMapDocument = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      html, body, #region-map { width: 100%; height: 100%; margin: 0; }
    </style>
  </head>
  <body>
    <div id="region-map"></div>
    <script type="text/javascript" charset="utf-8" async src="https://api-maps.yandex.ru/services/constructor/1.0/js/?um=constructor%3Af4680d3268340c5df84931af257f4b31669d028fe6823e120f613a8765842377&amp;width=100%25&amp;height=100%25&amp;lang=ru_RU&amp;scroll=true&amp;id=region-map"></script>
  </body>
</html>`;
const purchaseTerms = [
  "Возможна ипотека",
  "Возможна рассрочка",
  "Скидка при полной оплате",
  "Оплата любым удобным способом",
];
const questions = [
  {
    title: "Какие коммуникации есть на территории?",
    answer: utilities.map(({ title, text }) => `${title}: ${text}.`).join(" "),
  },
  {
    title: "Какой порядок покупки участка?",
    answer:
      "Выберите свободный участок на плане и оставьте заявку. Мы свяжемся с вами, договоримся о просмотре и расскажем о документах и условиях покупки.",
  },
  {
    title: "Есть ли ипотека и рассрочка?",
    answer:
      "Возможны ипотека и рассрочка. Оставьте заявку, чтобы обсудить условия для выбранного участка.",
  },
  {
    title: "Что находится рядом с посёлком?",
    answer: infrastructure.map(({ text }) => text).join(" "),
  },
];
type OpenDialog =
  "inquiry" | "gallery" | "plots" | "about" | "utilities" | "faq" | null;

function AvailablePlots({
  plots,
  onSelect,
}: {
  plots: Plot[];
  onSelect: (plot: Plot) => void;
}) {
  return (
    <ul className="oinelovo-plot-list">
      {plots.map((plot) => (
        <li key={plot.id}>
          <strong title={`Участок ${plot.id}`}>
            № {plotNumbers.get(plot.id) ?? plot.id}
          </strong>
          <span>{formatPlotNumber(plot.area)} сот.</span>
          <PlotPrice
            price={plot.price}
            fullPaymentPrice={plot.fullPaymentPrice}
          />
          <div className="oinelovo-plot-actions">
            <DomclickLink url={plot.mortgageUrl} plotId={plot.id} />
            <button
              className="oinelovo-button oinelovo-button--small"
              type="button"
              onClick={() => onSelect(plot)}
              aria-label={`Выбрать участок ${plot.id}`}
            >
              Выбрать
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Question({ title, answer }: { title: string; answer: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <div className="oinelovo-question" data-open={open}>
      <button
        className="oinelovo-question-trigger"
        type="button"
        id={`${id}-question`}
        aria-expanded={open}
        aria-controls={`${id}-answer`}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{title}</span>
        <Plus size="1rem" aria-hidden="true" />
      </button>
      <div
        className="oinelovo-question-panel"
        id={`${id}-answer`}
        role="region"
        aria-labelledby={`${id}-question`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="oinelovo-question-answer">
          <p>{answer}</p>
        </div>
      </div>
    </div>
  );
}

function Questions() {
  return questions.map((question) => (
    <Question key={question.title} {...question} />
  ));
}

function RegionalMap() {
  return (
    <div
      className="oinelovo-region-map"
      role="region"
      aria-label="Расположение Ойнеловских далей на карте"
    >
      <iframe
        className="oinelovo-region-map__widget"
        title="Яндекс Карта: Ойнеловские дали"
        srcDoc={regionalMapDocument}
        loading="lazy"
      />
      <a
        className="oinelovo-map-route"
        href={mapHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Найти Ойнеловские дали на Яндекс Картах"
      >
        <Navigation size="1rem" aria-hidden="true" /> Открыть на карте{" "}
        <ArrowRight size="0.875rem" aria-hidden="true" />
      </a>
    </div>
  );
}

export function Oinelovo() {
  const { plots, loading, error } = usePlots();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
  const [detailsPlotId, setDetailsPlotId] = useState<string | null>(null);
  const [requestKind, setRequestKind] = useState<ContactRequestKind>("viewing");
  const [photoIndex, setPhotoIndex] = useState(0);
  const projectPlots = useMemo(
    () => plots.filter((plot) => plot.settlement === project.plotFilter),
    [plots],
  );
  const availablePlots = useMemo(
    () => projectPlots.filter((plot) => plot.status === "Свободен"),
    [projectPlots],
  );
  const stats = useMemo(() => {
    const summary = summarizePlots(projectPlots, "full-payment");
    return {
      count: projectPlots.length || mapZones.length,
      area:
        summary.minimumArea === null || summary.maximumArea === null
          ? ""
          : `${formatPlotNumber(String(summary.minimumArea))}–${formatPlotNumber(String(summary.maximumArea))}`,
      price:
        summary.minimumAvailablePrice === null
          ? ""
          : formatPlotNumber(String(summary.minimumAvailablePrice)),
      priceRequiresFullPayment: Boolean(
        summary.cheapestAvailablePlot?.fullPaymentPrice,
      ),
    };
  }, [projectPlots]);
  const galleryPhotos = useMemo(
    () => [...photos.slice(photoIndex), ...photos.slice(0, photoIndex)],
    [photoIndex],
  );
  const plotsById = useMemo(
    () => new Map(projectPlots.map((plot) => [plot.id, plot])),
    [projectPlots],
  );
  const closeDialog = useCallback(() => setDialog(null), []);
  const showPlotDetails = useCallback((plot: Plot) => {
    setDialog(null);
    setDetailsPlotId(plot.id);
  }, []);
  const openInquiry = useCallback(() => {
    setRequestKind("viewing");
    setSelectedPlot(null);
    setDialog("inquiry");
  }, []);
  const bookPlot = useCallback((plot: Plot) => {
    setRequestKind("viewing");
    setSelectedPlot({ ...plot });
    setDialog("inquiry");
  }, []);
  const handleMapBooking = useCallback(
    (zone: MapZone) => {
      const plot = plotsById.get(zone.plotId);
      if (plot?.status === "Свободен") bookPlot(plot);
    },
    [bookPlot, plotsById],
  );
  const handleMapNotification = useCallback(
    (zone: MapZone) => {
      const plot = plotsById.get(zone.plotId);
      if (plot?.status !== "Забронирован") return;
      setSelectedPlot({ ...plot });
      setRequestKind("availability");
      setDialog("inquiry");
    },
    [plotsById],
  );
  const movePhoto = useCallback((step: number) => {
    setPhotoIndex(
      (current) => (current + step + photos.length) % photos.length,
    );
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${project.title} — ${siteConfig.brand}`;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="oinelovo-page project-typography">
      <OinelovoHeader onInquiry={openInquiry} />
      <PromotionBanner />
      <main>
        <section
          className="oinelovo-screen oinelovo-screen--choose"
          aria-label="Ойнеловские дали и выбор участка"
        >
          <div className="oinelovo-hero" id="top">
            <img
              className="oinelovo-hero-image"
              src={asset("images/nature/oinelovo-hero-1672.webp")}
              srcSet={`${asset("images/nature/oinelovo-hero-960.webp")} 960w, ${asset("images/nature/oinelovo-hero-1672.webp")} 1672w`}
              sizes="100vw"
              width={1672}
              height={941}
              alt="Лес и зелёные луга в тёплом вечернем свете"
              fetchPriority="high"
            />
            <div className="oinelovo-container oinelovo-hero-content">
              <nav
                className="oinelovo-breadcrumbs"
                aria-label="Хлебные крошки"
              ></nav>
              <div className="oinelovo-hero-copy">
                <span className="oinelovo-tag">Камерный посёлок</span>
                <h1>
                  Ойнеловские
                  <br />
                  дали
                </h1>
                <p>
                  Участки в окружении природы
                  <br />
                  всего в 25 км от КАД
                </p>
                <div className="oinelovo-hero-facts">
                  <div>
                    <MapPin />
                    <span>
                      Ленинградская область
                      <br />
                      вблизи Лесколово
                    </span>
                  </div>
                  <div>
                    <Fence />
                    <span>
                      <strong>{parcelCount(stats.count)}</strong>
                      <br />
                      {stats.area ? `${stats.area} соток` : "Камерный формат"}
                    </span>
                  </div>
                  <div>
                    <Wallet />
                    <span>
                      <strong>
                        {stats.price
                          ? `от ${stats.price} ₽`
                          : "Стоимость участков"}
                      </strong>
                      <br />
                      {stats.price
                        ? stats.priceRequiresFullPayment
                          ? "при 100% оплате"
                          : "за участок"
                        : "уточните у нас"}
                    </span>
                  </div>
                </div>
                <div className="oinelovo-hero-actions">
                  <a className="oinelovo-button" href="#uchastki">
                    Выбрать участок
                  </a>
                  <a
                    className="oinelovo-button oinelovo-button--light"
                    href="#location"
                  >
                    Как добраться
                  </a>
                </div>
              </div>
            </div>
          </div>

          <section
            className="oinelovo-plan"
            id="uchastki"
            aria-labelledby="oinelovo-plan-title"
          >
            <div className="oinelovo-container oinelovo-plan-grid" id="genplan">
              <div className="oinelovo-plan-copy">
                <h2 id="oinelovo-plan-title">План посёлка</h2>
                <p>
                  Статус участков является акутальным
                  <br></br>
                  Выберите свой участок на интерактивном плане.
                </p>
                <ul className="oinelovo-legend" aria-label="Статусы участков">
                  <li>
                    <i className="oinelovo-status--free" />
                    Свободен
                  </li>
                  <li>
                    <i className="oinelovo-status--reserved" />
                    Забронирован
                  </li>
                  <li>
                    <i className="oinelovo-status--sold" />
                    Продан
                  </li>
                </ul>
                {/* <a
                  className="oinelovo-button oinelovo-button--outline"
                  href={asset("images/masterplan-oinelovo-1024.webp")}
                  download="Ойнеловские-дали-план.webp"
                >
                  <Download size="1rem" />
                  Скачать план
                </a> */}
              </div>
              <figure className="oinelovo-plan-map">
                <span className="oinelovo-plan-compass" aria-hidden="true">
                  <span>N</span>
                  <Navigation size="1.125rem" />
                </span>
                <InteractiveMap
                  plots={projectPlots}
                  orientation="landscape"
                  imageSrc={asset("images/masterplan-oinelovo-1024.webp")}
                  imageSrcSet={`${asset("images/masterplan-oinelovo-640.webp")} 640w, ${asset("images/masterplan-oinelovo-1024.webp")} 1024w`}
                  imageSizes="(max-width: 47.5rem) 65vw, (max-width: 64rem) 38vw, (max-width: 93.333rem) 26vw, 24rem"
                  imageAlt="План Ойнеловских далей. Выберите участок, чтобы узнать площадь, цену и статус."
                  onBookPlot={handleMapBooking}
                  onNotifyPlot={handleMapNotification}
                  selectedPlotId={detailsPlotId}
                  onSelectedPlotChange={setDetailsPlotId}
                />
                <figcaption>
                  Нажмите на номер участка · Иллюстративный рендер
                </figcaption>
              </figure>
              <aside
                className="oinelovo-available"
                aria-labelledby="oinelovo-available-title"
              >
                <h3 id="oinelovo-available-title">Свободные участки</h3>
                {loading && (
                  <LoadingIndicator label="Загружаем участки…" compact />
                )}
                {error && (
                  <p className="oinelovo-data-error" role="alert">
                    {error}
                  </p>
                )}
                <AvailablePlots
                  plots={availablePlots.slice(0, 5)}
                  onSelect={showPlotDetails}
                />
                {!loading && !error && !availablePlots.length && (
                  <p>
                    Свободных участков пока нет. Свяжитесь с нами, чтобы узнать
                    о новых предложениях.
                  </p>
                )}
                {projectPlots.length > 0 && (
                  <p className="oinelovo-available-total">
                    В продаже: {parcelCount(availablePlots.length)}
                  </p>
                )}
                {availablePlots.length > 5 && (
                  <button
                    className="oinelovo-text-button"
                    type="button"
                    onClick={() => setDialog("plots")}
                  >
                    Все свободные участки <ArrowRight size="0.875rem" />
                  </button>
                )}
              </aside>
            </div>
          </section>
        </section>

        <section
          className="oinelovo-screen oinelovo-screen--life"
          aria-label="Жизнь в посёлке"
          id="about"
        >
          <div className="oinelovo-container">
            <div className="oinelovo-about-grid">
              <div className="oinelovo-about-copy">
                <h2>О посёлке</h2>
                <p>
                  «Ойнеловские дали» — камерный посёлок на{" "}
                  {parcelCount(stats.count)}, расположенный в окружении природы.
                  Приватная территория для тех, кто ценит тишину, собственное
                  пространство и узкий круг соседей.
                </p>
                <div className="oinelovo-about-facts">
                  <div>
                    <span>
                      <Fence />
                    </span>
                    <strong>
                      {stats.count}
                      <small>участок в посёлке</small>
                    </strong>
                  </div>
                  <div>
                    <span>
                      <Ruler />
                    </span>
                    <strong>
                      {stats.area || "Участки"}
                      <small>{stats.area ? "соток" : "разной площади"}</small>
                    </strong>
                  </div>
                  <div>
                    <span>
                      <Trees />
                    </span>
                    <strong>
                      Общие зоны<small>отдыха</small>
                    </strong>
                  </div>
                  <div>
                    <span>
                      <Zap />
                    </span>
                    <strong>
                      Необходимые<small>коммуникации</small>
                    </strong>
                  </div>
                </div>
                <button
                  className="oinelovo-button"
                  type="button"
                  onClick={() => setDialog("about")}
                >
                  Узнать больше о проекте
                </button>
              </div>
              <div
                className="oinelovo-about-photo"
                role="region"
                aria-label="Фотографии территории"
              >
                <img
                  src={asset(photos[photoIndex].src)}
                  srcSet={`${asset(photos[photoIndex].preview)} 640w, ${asset(photos[photoIndex].src)} 1280w`}
                  sizes="(max-width: 47.5rem) 100vw, 55vw"
                  width={1280}
                  height={720}
                  alt={photos[photoIndex].alt}
                  loading="lazy"
                  decoding="async"
                />
                <div className="oinelovo-photo-arrows">
                  <button
                    type="button"
                    onClick={() => movePhoto(-1)}
                    aria-label="Предыдущая фотография"
                  >
                    <ChevronLeft size="1.125rem" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePhoto(1)}
                    aria-label="Следующая фотография"
                  >
                    <ChevronRight size="1.125rem" />
                  </button>
                </div>
              </div>
            </div>

            <div className="oinelovo-amenities-grid" id="advantages">
              <div className="oinelovo-gallery-block">
                <h3>Фотографии территории</h3>
                <div className="oinelovo-thumbnails">
                  {galleryPhotos.slice(0, 3).map((photo) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => {
                        setPhotoIndex(photos.indexOf(photo));
                        setDialog("gallery");
                      }}
                      aria-label={`Открыть фотографию: ${photo.alt}`}
                    >
                      <img
                        src={asset(photo.preview)}
                        width={640}
                        height={360}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ))}
                  <button
                    className="oinelovo-thumbnail-prev"
                    type="button"
                    onClick={() => movePhoto(-1)}
                    aria-label="Предыдущие фотографии"
                  >
                    <ChevronLeft size="1rem" />
                  </button>
                  <button
                    className="oinelovo-thumbnail-next"
                    type="button"
                    onClick={() => movePhoto(1)}
                    aria-label="Следующие фотографии"
                  >
                    <ChevronRight size="1rem" />
                  </button>
                </div>
                <button
                  className="oinelovo-button oinelovo-button--outline"
                  type="button"
                  onClick={() => setDialog("gallery")}
                >
                  Смотреть все фото
                </button>
              </div>
              <div className="oinelovo-utilities-block">
                <h3>Коммуникации и дороги</h3>
                <dl className="oinelovo-utilities">
                  {utilities.map(({ icon: Icon, title, text }) => (
                    <div key={title}>
                      <dt>
                        <span>
                          <Icon size="1.0625rem" />
                        </span>
                        {title}
                      </dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {/* <aside className="oinelovo-documents">
                <House size="3.5rem" strokeWidth={0.8} aria-hidden="true" />
                <p>
                  Все коммуникации
                  <br />и условия подключения —<br />
                  подробнее о проекте
                </p>
                <button
                  className="oinelovo-button"
                  type="button"
                  onClick={() => setDialog("utilities")}
                >
                  Информация о посёлке
                </button>
              </aside> */}
            </div>
          </div>
        </section>

        <section
          className="oinelovo-screen oinelovo-screen--visit"
          aria-label="Расположение, покупка и контакты"
        >
          <div
            className="oinelovo-container oinelovo-location-grid"
            id="location"
          >
            <div className="oinelovo-location-copy">
              <h3>Расположение</h3>
              <p>
                Ленинградская область, всего 25 км от КАД. Природа и спокойствие
                загородной жизни с необходимой инфраструктурой рядом.
              </p>
              <div className="oinelovo-location-facts">
                <div>
                  <CarFront size="1.125rem" />
                  <strong>25 км</strong>
                  <span>от КАД</span>
                </div>
                <div>
                  <Clock3 size="1.125rem" />
                  <strong>5–10 мин</strong>
                  <span>до магазинов</span>
                </div>
                <div>
                  <ShoppingBag size="1.125rem" />
                  <strong>Всё рядом</strong>
                  <span>для жизни</span>
                </div>
              </div>
              <MapLocationAction location={oinelovoLocation} />
            </div>
            <RegionalMap />
            <div className="oinelovo-purchase">
              <h3>Условия покупки</h3>
              <ul>
                {purchaseTerms.map((term) => (
                  <li key={term}>
                    <Check size="1rem" />
                    {term}
                  </li>
                ))}
              </ul>
              <button
                className="oinelovo-button oinelovo-button--outline"
                type="button"
                onClick={openInquiry}
              >
                Получить консультацию
              </button>
            </div>
          </div>

          <div className="oinelovo-closing" id="form">
            <div className="oinelovo-container oinelovo-closing-grid">
              {/* <div className="oinelovo-faq"> */}
              {/* <h3>Частые вопросы</h3>
                <Questions />
                <button
                  className="oinelovo-text-button"
                  type="button"
                  onClick={() => setDialog("faq")}
                >
                  Все вопросы и ответы <ArrowRight size="0.875rem" />
                </button> */}
              {/* </div> */}
              <div className="oinelovo-visit-card">
                <img
                  src={asset("images/oinelovo/aerial-768.webp")}
                  width={768}
                  height={432}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <h3>
                    Хотите узнать больше
                    <br />
                    или записаться на просмотр?
                  </h3>
                  <p>
                    Оставьте заявку, и мы расскажем о свободных участках,
                    актуальных ценах и ответим на все вопросы.
                  </p>
                  <button
                    className="inquiry-button"
                    type="button"
                    onClick={openInquiry}
                  >
                    Оставить заявку
                  </button>
                </div>
              </div>
              <address className="project-contact-card oinelovo-contact-card">
                <ContactPeople className="oinelovo-contact__people" />
                {contactPeople.length === 0 && (
                  <button
                    className="oinelovo-contact-action"
                    type="button"
                    onClick={openInquiry}
                  >
                    Связаться с нами
                  </button>
                )}
                <small className="oinelovo-contact-card__hours">
                  {siteConfig.hours}
                </small>
                <div>
                  <MapPin size="1.625rem" />
                  <span>
                    Ленинградская область<small>Ойнеловские дали</small>
                  </span>
                </div>
              </address>
            </div>
          </div>
        </section>
      </main>
      <OinelovoFooter />

      {dialog === "inquiry" && (
        <ProjectDialog
          title={
            requestKind === "availability"
              ? "Уведомить об освобождении"
              : "Записаться на просмотр"
          }
          onClose={closeDialog}
          className="contact-dialog"
          closeDisabled={inquirySubmitting}
          icon={
            requestKind === "availability" ? (
              <BellRing size={22} strokeWidth={1.75} />
            ) : (
              <CalendarDays size={22} strokeWidth={1.75} />
            )
          }
        >
          <Contacts
            selectedPlot={selectedPlot}
            requestKind={requestKind}
            initialProject={project.plotFilter}
            id="inquiry-form"
            variant="dialog"
            onSubmittingChange={setInquirySubmitting}
          />
        </ProjectDialog>
      )}
      {dialog === "gallery" && (
        <ProjectDialog
          title="Фотографии территории"
          onClose={closeDialog}
          className="oinelovo-photo-dialog"
        >
          <PlotCarousel photos={galleryPhotos} title={project.title} />
        </ProjectDialog>
      )}
      {dialog === "plots" && (
        <ProjectDialog title="Все свободные участки" onClose={closeDialog}>
          <AvailablePlots plots={availablePlots} onSelect={showPlotDetails} />
          {!availablePlots.length && <p>Свободных участков пока нет.</p>}
        </ProjectDialog>
      )}
      {dialog === "faq" && (
        <ProjectDialog title="Вопросы о посёлке" onClose={closeDialog}>
          <Questions />
        </ProjectDialog>
      )}
      {dialog === "utilities" && (
        <ProjectDialog title="Коммуникации и дороги" onClose={closeDialog}>
          <dl className="oinelovo-utilities">
            {utilities.map(({ title, text }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <p>
            Уточним условия подключения и ответим на вопросы во время
            консультации.
          </p>
          <button
            className="oinelovo-button"
            type="button"
            onClick={openInquiry}
          >
            Получить консультацию
          </button>
        </ProjectDialog>
      )}
      {dialog === "about" && (
        <ProjectDialog title="Ойнеловские дали" className="about-dialog" onClose={closeDialog} hideHeader>
          {infrastructure.map(({ icon, title, text }) => {
            const Icon = aboutSectionIcons[title] ?? icon;
            return (
            <article className="oinelovo-detail" key={title}>
              <span className="oinelovo-detail__icon">
                <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{title === "Активный отдых" ? nearbyLeisureDescription : text}</p>
                {title === "Активный отдых" && nearbyPlacesMapUrl && (
                  <a className="oinelovo-text-button" href={nearbyPlacesMapUrl}
                    target="_blank" rel="noopener noreferrer">
                    Все места в Яндекс Картах
                    <ArrowRight size="0.875rem" aria-hidden="true" />
                    <span className="sr-only">(в новой вкладке)</span>
                  </a>
                )}
              </div>
            </article>
            );
          })}
          <div className="about-dialog__actions">
            <button className="inquiry-button" type="button" onClick={openInquiry}>
              Записаться на просмотр
            </button>
            <button className="project-dialog__close" type="button" onClick={closeDialog}>
              <X size="1.125rem" aria-hidden="true" />
              Закрыть
            </button>
          </div>
        </ProjectDialog>
      )}
    </div>
  );
}
