"use client";

import Image from "next/image";
import { useState } from "react";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** A YouTube video that loads the player only when you press play. */
export function VideoCard({ id, title, channel, publishedAt }: { id: string; title: string; channel: string; publishedAt?: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-white/5 ring-1 ring-line">
        {playing ? (
          <iframe
            className="absolute inset-0 size-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`Play: ${title}`}>
            <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover opacity-85 transition group-hover:opacity-100" />
            <span className="glass absolute bottom-3 left-3 flex items-center gap-2 rounded-full py-1.5 pr-4 pl-2 text-sm">
              <span className="grid size-6 place-items-center rounded-full bg-ink text-bg">
                <svg viewBox="0 0 24 24" className="ml-0.5 size-3 fill-current" aria-hidden="true">
                  <path d="M7 4.5v15l12.5-7.5z" />
                </svg>
              </span>
              Play
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3">
        <span className="block leading-snug font-medium text-pretty">{title}</span>
        <span className="mt-1 block text-sm text-faint">
          {channel}
          {publishedAt && ` · ${dateFmt.format(new Date(publishedAt))}`}
          {" · "}
          <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
            YouTube
          </a>
        </span>
      </figcaption>
    </figure>
  );
}
