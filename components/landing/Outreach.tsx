"use client";
import { FaLongArrowAltRight } from "react-icons/fa";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { FaMosque } from "react-icons/fa";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../Carousel";
import Box from "@mui/material/Box";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import StepContent from "@mui/material/StepContent";
import Typography from "@mui/material/Typography";
import Autoplay from "embla-carousel-autoplay";
import { useEffect, useRef, useState } from "react";
import { motion, PanInfo } from "framer-motion";

interface CardData {
  id: number;
  imageUrl: string;
  title: string;
}

interface IconProps {
  className?: string;
}

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}

interface CardProps {
  card: CardData;
  index: number;
  activeIndex: number;
  totalCards: number;
}

const daawaGallery: Record<number, string> = {
  1: "/assets/iick front.png",
  2: "/assets/bluebg.jpg",
  3: "/assets/iick front.png",
  4: "/assets/iick front.png",
  5: "/assets/iick front.png",
};

const steps = [
  {
    place: "Outreach Area 1",
    date: "12 Sep 2026",
    reverts: 24,
  },
  {
    place: "Outreach Area 2",
    date: "19 Sep 2026",
    reverts: 31,
  },
  {
    place: "Outreach Area 3",
    date: "26 Sep 2026",
  },
];
const Badge: React.FC<BadgeProps> = ({ children, className }) => (
  <div
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium ${className}`}
  >
    {children}
  </div>
);
const cardData: CardData[] = [
  {
    id: 1,
    imageUrl: "/assets/bluebg.jpg",
    title: "Crimson Forest",
  },
  {
    id: 2,
    imageUrl:
      "https://i.pinimg.com/736x/21/16/f7/2116f71f9d51d875e44d809f074ff079.jpg",
    title: "Misty Mountains",
  },
  {
    id: 3,
    imageUrl:
      "https://i.pinimg.com/1200x/fe/c2/0d/fec20d2958059b8463bffb138d4eaac6.jpg",
    title: "Floating Islands",
  },
  {
    id: 4,
    imageUrl:
      "https://i.pinimg.com/736x/84/dc/62/84dc62de850a34a9d420c97f3a2d58f4.jpg",
    title: "Crystal Cave",
  },
  {
    id: 5,
    imageUrl:
      "https://i.pinimg.com/1200x/be/c3/7e/bec37e2c43e703f922f887db2578ce2e.jpg",
    title: "Sunset Peaks",
  },
  {
    id: 6,
    imageUrl:
      "https://i.pinimg.com/736x/47/dd/47/47dd47b0d66c2fa641e03e370bcb5433.jpg",
    title: "Night Sky",
  },
  {
    id: 7,
    imageUrl:
      "https://i.pinimg.com/736x/05/01/bc/0501bcd327d9df915e83154bbf9456e3.jpg",
    title: "Ancient Ruins",
  },
  {
    id: 8,
    imageUrl:
      "https://i.pinimg.com/736x/c1/46/be/c146bebffca026d2c4fa76cc85aac917.jpg",
    title: "Magical Tree",
  },
  {
    id: 9,
    imageUrl:
      "https://i.pinimg.com/736x/91/7a/51/917a51df0d444def3cade8d626305a67.jpg",
    title: "Celestial Waters",
  },
];
const TakeTheStep = () => {
  const [activeIndex, setActiveIndex] = useState(
    Math.floor(cardData.length / 2),
  );
  const [isPaused, setIsPaused] = useState(false);
  const autoplayIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const autoplayDelay = 3000;

  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % cardData.length);
  };

  useEffect(() => {
    if (!isPaused) {
      autoplayIntervalRef.current = setInterval(goToNext, autoplayDelay);
    }
    return () => {
      if (autoplayIntervalRef.current) {
        clearInterval(autoplayIntervalRef.current);
      }
    };
  }, [isPaused, activeIndex]);

  const changeSlide = (newIndex: number) => {
    const newSafeIndex = (newIndex + cardData.length) % cardData.length;
    setActiveIndex(newSafeIndex);
    if (autoplayIntervalRef.current) {
      clearInterval(autoplayIntervalRef.current);
    }
    if (!isPaused) {
      autoplayIntervalRef.current = setInterval(goToNext, autoplayDelay);
    }
  };

  const onDragEnd = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    const dragThreshold = 75;
    const dragOffset = info.offset.x;
    if (dragOffset > dragThreshold) {
      changeSlide(activeIndex - 1);
    } else if (dragOffset < -dragThreshold) {
      changeSlide(activeIndex + 1);
    }
  };

  // The last outreach area is always the active/upcoming one.
  const activeStep = steps.length - 1;

  return (
    <div className="relative flex w-full h-fit md:h-screen flex-col items-center">
      <div className="relative z-20 mt-9">
        {/* Content */}
        <div className="text-white flex flex-col w-[90vw] mt-10 justify-between mx-auto items-center text-center">
          {/* heading */}
          <div className=" heading w-full text-center">
            <div className=" py-1 px-2 border-cyan-400 border-2 w-fit mx-auto">
              <span className=" font-plex  font-bold text-orange-400">
                UNTIL THE TRUTH ENTERS EVERY HOME
              </span>
            </div>
            <span className=" text-cyan-300 [-webkit-text-stroke:1px_cyan] font-plex font-extrabold text-[1.8rem] sm:text-[3rem]">
              OUR NEXT
            </span>
            <span className=" text-orange-500 font-aref font-extrabold text-[1.8rem] sm:text-[3rem]">
              &nbsp;OUTREACH
            </span>
          </div>

          <div className="flex flex-col [@media(min-width:700px)]:flex-row w-[90%] gap-5 sm:gap-10 items-center mt-4 sm:mt-0">
            {/* LEFT COMPONENT GALLERY */}
            <div className="flex-1 min-w-0 order-2 ">
              <div className="w-full  max-w-5xl mx-auto py-10">
                <div
                  className="w-full max-w-5xl mx-auto p-4"
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                >
                  <div className="relative flex h-[60vh] w-full flex-col rounded-3xl border border-white/10 bg-zinc-900 p-4 pt-6 md:p-6">
                    <Badge className="absolute left-4 top-6 rounded-xl border border-gray-300 dark:border-white/10 text-base text-gray-700 dark:text-white/80 bg-gray-100/80 dark:bg-black/20 backdrop-blur-sm md:left-6">
                      <FaMosque className="fill-[#e97602] stroke-1 text-neutral-800 h-5 w-5 mr-1" />
                      IICK OUTREACHES
                    </Badge>

                    <div className="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden pt-12 mt-3">
                      <motion.div
                        className="relative w-full h-full flex items-center justify-center"
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onDragEnd={onDragEnd}
                      >
                        {cardData.map((card, index) => (
                          <Card
                            key={card.id}
                            card={card}
                            index={index}
                            activeIndex={activeIndex}
                            totalCards={cardData.length}
                          />
                        ))}
                      </motion.div>
                    </div>

                    <div className="flex items-center justify-center gap-6 mt-6">
                      <button
                        onClick={() => changeSlide(activeIndex - 1)}
                        className="p-2 rounded-full bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-300 dark:border-white/10 text-gray-700 dark:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500"
                      >
                        <FaChevronLeft className="w-6 h-6" />
                      </button>

                      <div className="flex items-center justify-center gap-2">
                        {cardData.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => changeSlide(index)}
                            className={`h-2 rounded-full transition-all duration-300 focus:outline-none ${
                              activeIndex === index
                                ? "w-6 bg-pink-400"
                                : "w-2 bg-gray-300 dark:bg-neutral-600 hover:bg-gray-400 dark:hover:bg-neutral-500"
                            }`}
                            aria-label={`Go to slide ${index + 1}`}
                          />
                        ))}
                      </div>

                      <button
                        onClick={() => changeSlide(activeIndex + 1)}
                        className="p-2 rounded-full bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-300 dark:border-white/10 text-gray-700 dark:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500"
                      >
                        <FaChevronRight className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COMPONENT */}
            <div className="flex-1 min-w-0 flex flex-col gap-6">
              {/* STEPPER */}
              <div className="w-full">
                <Box sx={{ maxWidth: 400 }}>
                  <Stepper activeStep={activeStep} orientation="vertical">
                    {steps.map((step, index) => (
                      <Step key={`${step.place}-${step.date}`}>
                        <StepLabel
                          sx={{
                            "& .MuiStepLabel-label": {
                              color:
                                index === activeStep
                                  ? "#f97316 !important"
                                  : "#22d3ee !important",
                              fontWeight: "bold",
                            },

                            // Completed outreach icon
                            "& .MuiStepIcon-root.Mui-completed": {
                              color: "#22d3ee",
                            },

                            // Active outreach icon
                            "& .MuiStepIcon-root.Mui-active": {
                              color: "#f97316",
                            },
                          }}
                          optional={
                            index === steps.length - 1 ? (
                              <Typography
                                variant="caption"
                                className="text-white"
                              >
                                Pending
                              </Typography>
                            ) : null
                          }
                        >
                          {step.place}, {step.date}
                          {index !== activeStep && ` - ${step.reverts} Reverts`}
                        </StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                </Box>
              </div>

              {/* VOLUNTEER BUTTON */}
              <div className="w-full">
                <button className="w-full text-[#0b0257] font-['Plex_Sans',sans-serif] font-bold bg-orange-400 p-2 border-2 border-white flex items-center justify-center gap-2">
                  <span>VOLUNTEER TODAY</span>
                  <FaLongArrowAltRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeTheStep;
function Card({ card, index, activeIndex, totalCards }: CardProps) {
  let offset = index - activeIndex;

  if (offset > totalCards / 2) {
    offset -= totalCards;
  } else if (offset < -totalCards / 2) {
    offset += totalCards;
  }

  const isVisible = Math.abs(offset) <= 1;

  const animate = {
    x: offset * 180,
    scale: offset === 0 ? 1 : 0.8,
    zIndex: totalCards - Math.abs(offset),
    opacity: isVisible ? 1 : 0,
    transition: {
      type: "spring" as const,
      stiffness: 260,
      damping: 30,
    },
  };

  return (
    <motion.div
      className="absolute w-[300px] md:w-[350px] h-[100%]"
      id="outreach"
      style={{
        transformStyle: "preserve-3d",
      }}
      animate={animate}
      initial={false}
    >
      <div className="relative w-full h-full rounded-3xl shadow-2xl overflow-hidden bg-gray-200 dark:bg-neutral-800">
        <img
          src={card.imageUrl}
          alt={card.title}
          className="w-full h-full object-cover pointer-events-none"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src =
              "https://placehold.co/400x600/1e1e1e/ffffff?text=Image+Missing";
          }}
        />

        <div className="absolute bottom-0 left-0 right-0 p-4 bg-linear-to-t from-black/70 to-transparent">
          <h4 className="text-white text-lg font-semibold">{card.title}</h4>
        </div>
      </div>
    </motion.div>
  );
}
