import Link from "next/link";

type Props = {
  title: string;
  description: string;
  buttonText: string;
  link: string;
};

export default function FeatureCard({
  title,
  description,
  buttonText,
  link,
}: Props) {
  return (
    <div style={styles.card}>
      <h2>{title}</h2>
      <p>{description}</p>

      <Link href={link}>
        <button style={styles.button}>{buttonText}</button>
      </Link>
    </div>
  );
}

const styles = {
  card: {
    border: "1px solid #ddd",
    padding: "20px",
    borderRadius: "10px",
    margin: "10px",
    width: "250px",
  },
  button: {
    marginTop: "10px",
    padding: "8px 12px",
    cursor: "pointer",
  },
};