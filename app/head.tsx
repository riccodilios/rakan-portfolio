export default function Head() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://rakan-portfolio.netlify.app"
  ).replace(/\/$/, "");
  const ogImage = `${siteUrl}/projects/rakan.png`;
  const title = "Rakan Al Hakim | Software Engineer & Systems Thinker";
  const description =
    "Engineering across software, artificial intelligence, data systems, infrastructure, and emerging technologies.";

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
    </>
  );
}
