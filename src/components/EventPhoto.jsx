import React, { useState } from "react";

export default function EventPhoto({
  photo,
  sample,
  eager = false,
}) {
  const [failedSources, setFailedSources] =
    useState([]);

  const uploadedSrc = photo
    ? `/media/${photo.id}`
    : null;

  const sampleSrc = sample?.url;

  const useUploaded =
    uploadedSrc &&
    !failedSources.includes(uploadedSrc);

  const useSample =
    sampleSrc &&
    !failedSources.includes(sampleSrc);

  const src = useUploaded
    ? uploadedSrc
    : useSample
      ? sampleSrc
      : null;

  const showingSample =
    !useUploaded && Boolean(useSample);

  const alt = useUploaded
    ? photo?.title || "Yesh Events photograph"
    : sample?.title || "Event decoration";

  function handleImageError() {
    setFailedSources((previous) => [
      ...previous,
      src,
    ]);
  }

  return (
    <figure className="event-photo">
      {src ? (
        <img
          key={src}
          className="photo"
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={handleImageError}
        />
      ) : (
        <div className="photo-fallback">
          <span>✦</span>
          <small>Event photography</small>
        </div>
      )}

      {showingSample && sample?.source && (
        <figcaption>
          <a
            href={sample.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            Inspiration · {sample.author}
          </a>

          {" · "}

          <a
            href={
              sample.licenseUrl ||
              "https://creativecommons.org/licenses/by-sa/4.0/"
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            {sample.license || "CC BY-SA 4.0"}
          </a>
        </figcaption>
      )}
    </figure>
  );
}