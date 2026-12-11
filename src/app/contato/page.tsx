import PageLayout from "@/components/PageLayout";
import SocialIcons from "@/components/SocialIcons";
import ContactForm from "@/components/ContactForm";
import CinematicPage from "@/components/cinematic/CinematicPage";
import PageHero from "@/components/cinematic/PageHero";
import { getSiteConfig } from "@/lib/site-config";

export default async function ContatoPage() {
  const config = await getSiteConfig();
  const { contact } = config;
  const phoneDigits = contact.phone?.replace(/\D/g, "") || "";

  return (
    <PageLayout config={config}>
      <CinematicPage slug="contato">
        <PageHero
          id="contato-title"
          kicker="Canal oficial"
          title={contact.title?.trim() || "Fale comigo"}
          lede={`Mensagens, pedidos de agenda e esclarecimentos para a equipe de ${config.site.title}.`}
          object={<span className="mc-object-word">Fale</span>}
        />

        <section className="mc-paper mc-contact" aria-label="Contato">
          <div className="mc-wrap mc-contact__grid">
            <aside className="mc-contact__info" data-sc-stagger="60" aria-label="Informações de contato">
              <dl className="mc-contact__list">
                {contact.email && (
                  <div data-sc-in>
                    <dt>E-mail</dt>
                    <dd>
                      <a href={`mailto:${contact.email}`}>{contact.email}</a>
                    </dd>
                  </div>
                )}
                {contact.phone && (
                  <div data-sc-in>
                    <dt>Telefone</dt>
                    <dd>{phoneDigits ? <a href={`tel:+55${phoneDigits}`}>{contact.phone}</a> : contact.phone}</dd>
                  </div>
                )}
                {contact.address && (
                  <div data-sc-in>
                    <dt>Localização</dt>
                    <dd>{contact.address}</dd>
                  </div>
                )}
              </dl>
              <div className="mc-contact__social" data-sc-in>
                <p className="mc-contact__label">Redes sociais</p>
                <SocialIcons social={config.social} variant="footer" />
              </div>
            </aside>

            <div className="mc-contact__form" data-sc-in>
              <h2 className="mc-h3">Envie sua mensagem</h2>
              <ContactForm recipientEmail={contact.email} siteTitle={config.site.title} />
            </div>
          </div>
        </section>
      </CinematicPage>
    </PageLayout>
  );
}
