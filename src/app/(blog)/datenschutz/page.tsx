import { BlogShell } from "@/components/blog/blog-shell"

function PrivacySection({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{title}</h2>
      {children}
    </section>
  )
}

function PrivacySubheading({ children }: { children: React.ReactNode }) {
  return <h3 className="pt-4 text-xl font-semibold tracking-[-0.02em]">{children}</h3>
}

export default function PrivacyPage() {
  return (
    <BlogShell className="bg-white text-black">
      <article className="px-6 py-[clamp(5rem,12vw,10rem)] sm:px-10">
        <div className="mx-auto w-full max-w-3xl">
          <h1 className="blog-display font-blog-display text-[clamp(3.5rem,8vw,7rem)] leading-none">
            Datenschutz
          </h1>

          <div className="mt-16 space-y-16 text-base leading-relaxed sm:text-lg">
            <PrivacySection title="1. Datenschutz auf einen Blick">
              <PrivacySubheading>Allgemeine Hinweise</PrivacySubheading>
              <p>
                Der Schutz deiner personenbezogenen Daten ist uns wichtig. Diese Datenschutzerklärung
                informiert darüber, welche personenbezogenen Daten beim Besuch dieser Website verarbeitet
                werden, zu welchen Zwecken dies geschieht und welche Rechte dir zustehen.
              </p>
              <p>
                Personenbezogene Daten sind alle Informationen, mit denen du persönlich identifiziert
                werden kannst, beispielsweise deine IP-Adresse, dein Name oder deine E-Mail-Adresse.
              </p>

              <PrivacySubheading>Verantwortliche Stelle</PrivacySubheading>
              <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
              <address className="not-italic">
                Anina Schulz<br />
                Togostraße 81<br />
                13351 Berlin<br />
                Deutschland
              </address>
              <p>
                E-Mail: <a className="underline underline-offset-4" href="mailto:aninasview@gmail.com">aninasview@gmail.com</a>
              </p>
              <p>
                Verantwortliche Stelle ist die natürliche oder juristische Person, die allein oder
                gemeinsam mit anderen über die Zwecke und Mittel der Verarbeitung personenbezogener Daten
                entscheidet.
              </p>
            </PrivacySection>

            <PrivacySection title="2. Hosting">
              <p>Diese Website wird bei folgendem Anbieter gehostet:</p>
              <address className="not-italic">
                Vercel Inc.<br />
                440 N Barranca Ave #4133<br />
                Covina, CA 91723<br />
                USA
              </address>
              <p>
                Wenn du diese Website aufrufst, verarbeitet Vercel technisch erforderliche Daten, um die
                Website bereitzustellen, ihre Sicherheit zu gewährleisten und mögliche technische Fehler
                zu erkennen.
              </p>
              <p>Dabei können insbesondere folgende Daten verarbeitet werden:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>IP-Adresse,</li>
                <li>Datum und Uhrzeit des Zugriffs,</li>
                <li>aufgerufene Seite beziehungsweise Datei,</li>
                <li>zuvor besuchte Seite oder Referrer-URL,</li>
                <li>Browsertyp und Browserversion,</li>
                <li>Betriebssystem und Gerätetyp,</li>
                <li>ungefähre Standortinformationen auf Grundlage der IP-Adresse,</li>
                <li>HTTP-Statuscode,</li>
                <li>übertragene Datenmenge sowie</li>
                <li>sonstige technische Protokoll- und Diagnosedaten.</li>
              </ul>
              <p>
                Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes
                Interesse besteht in einer sicheren, zuverlässigen und technisch funktionsfähigen
                Bereitstellung unserer Website sowie in der Abwehr von Missbrauch und Angriffen.
              </p>
              <p>
                Die Daten werden nur so lange verarbeitet, wie dies für die Bereitstellung der Website,
                die Gewährleistung ihrer Sicherheit, die Fehleranalyse oder die Erfüllung gesetzlicher
                Pflichten erforderlich ist. Anschließend werden sie gelöscht oder anonymisiert, sofern
                keine gesetzlichen Aufbewahrungspflichten oder sonstigen berechtigten Gründe für eine
                weitere Verarbeitung bestehen.
              </p>

              <PrivacySubheading>Datenübermittlung in die USA</PrivacySubheading>
              <p>
                Vercel ist ein Unternehmen mit Sitz in den USA. Daher kann nicht ausgeschlossen werden,
                dass personenbezogene Daten auch in den USA oder in anderen Staaten außerhalb der
                Europäischen Union beziehungsweise des Europäischen Wirtschaftsraums verarbeitet werden.
              </p>
              <p>
                Vercel gibt an, für Datenübermittlungen aus der Europäischen Union geeignete
                Übermittlungsmechanismen einzusetzen. Dazu können insbesondere der Angemessenheitsbeschluss
                der Europäischen Kommission zum EU-US Data Privacy Framework sowie die von der Europäischen
                Kommission genehmigten Standardvertragsklauseln gehören.
              </p>
              <p>
                Bei einer Verarbeitung in Drittstaaten kann trotz vertraglicher und organisatorischer
                Schutzmaßnahmen nicht in jedem Fall ein mit der Europäischen Union vollständig vergleichbares
                Datenschutzniveau gewährleistet werden.
              </p>
              <p>Weitere Informationen zur Datenverarbeitung durch Vercel findest du in den Datenschutzhinweisen von Vercel.</p>
            </PrivacySection>

            <PrivacySection title="3. Verschlüsselte Verbindung">
              <p>
                Diese Website nutzt aus Sicherheitsgründen eine SSL- beziehungsweise TLS-Verschlüsselung.
                Eine verschlüsselte Verbindung erkennst du unter anderem daran, dass die Adresszeile deines
                Browsers mit „https://“ beginnt.
              </p>
              <p>
                Durch die Verschlüsselung sollen Daten, die zwischen deinem Browser und unserer Website
                übertragen werden, vor dem unbefugten Zugriff Dritter geschützt werden.
              </p>
            </PrivacySection>

            <PrivacySection title="4. Cookies, Analyse- und Trackingdienste">
              <p>
                Diese Website setzt derzeit keine eigenen Cookies zu Analyse-, Marketing- oder
                Personalisierungszwecken ein.
              </p>
              <p>
                Wir verwenden keine Dienste wie Google Analytics, Meta Pixel, TikTok Pixel oder
                vergleichbare Trackingtechnologien. Ebenso findet keine personenbezogene Auswertung deines
                Nutzungsverhaltens durch uns statt.
              </p>
              <p>
                Soweit technisch notwendige Informationen auf deinem Endgerät gespeichert oder ausgelesen
                werden, erfolgt dies ausschließlich, wenn dies für die Bereitstellung der von dir
                ausdrücklich gewünschten Website und ihrer grundlegenden Funktionen erforderlich ist.
              </p>
              <p>
                Sollten zukünftig nicht notwendige Cookies, Analysewerkzeuge oder vergleichbare Technologien
                eingesetzt werden, werden wir dich vor deren Einsatz informieren und – soweit gesetzlich
                erforderlich – deine Einwilligung einholen. Diese Datenschutzerklärung wird in diesem Fall
                entsprechend angepasst.
              </p>
            </PrivacySection>

            <PrivacySection title="5. Kontaktaufnahme per E-Mail">
              <p>
                Wenn du uns per E-Mail kontaktierst, verarbeiten wir die von dir übermittelten Daten. Dazu
                können insbesondere dein Name, deine E-Mail-Adresse, der Inhalt deiner Nachricht sowie weitere
                von dir freiwillig mitgeteilte Informationen gehören.
              </p>
              <p>Die Verarbeitung erfolgt, um deine Anfrage zu bearbeiten und mit dir zu kommunizieren.</p>
              <p>
                Soweit deine Anfrage auf den Abschluss oder die Durchführung eines Vertrags gerichtet ist,
                erfolgt die Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO. Bei sonstigen
                Anfragen erfolgt die Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Unser
                berechtigtes Interesse besteht in der sachgerechten Bearbeitung und Beantwortung deiner
                Anfrage.
              </p>
              <p>
                Soweit du ausdrücklich in eine weitergehende Verarbeitung eingewilligt hast, erfolgt diese
                auf Grundlage von Art. 6 Abs. 1 lit. a DSGVO. Eine erteilte Einwilligung kannst du jederzeit
                mit Wirkung für die Zukunft widerrufen.
              </p>
              <p>
                Die im Rahmen der Kontaktaufnahme verarbeiteten Daten werden gelöscht, sobald deine Anfrage
                abschließend bearbeitet wurde und keine gesetzlichen Aufbewahrungspflichten oder sonstigen
                berechtigten Gründe für eine weitere Speicherung bestehen.
              </p>
              <p>Bitte beachte, dass die Kommunikation per unverschlüsselter E-Mail Sicherheitsrisiken aufweisen kann.</p>
            </PrivacySection>

            <PrivacySection title="6. Externe Links">
              <p>
                Diese Website enthält Links zu externen Websites, auf deren Inhalte und Datenverarbeitung
                wir keinen Einfluss haben.
              </p>
              <p>
                Wenn du einen externen Link anklickst, verlässt du unsere Website. Der jeweilige externe
                Anbieter kann anschließend personenbezogene Daten verarbeiten, insbesondere deine IP-Adresse,
                Browserinformationen, Geräteinformationen sowie Informationen über die zuvor besuchte Seite.
              </p>
              <p>
                Für die Datenverarbeitung auf der verlinkten Website ist grundsätzlich der jeweilige
                Betreiber verantwortlich. Bitte informiere dich dort über die geltenden Datenschutzbestimmungen.
              </p>
            </PrivacySection>

            <PrivacySection title="7. Amazon-Partnerprogramm und Affiliate-Links">
              <p>
                Auf dieser Website verwenden wir Affiliate-Links zum Onlineangebot von Amazon. Diese Links
                sind als Werbe- beziehungsweise Affiliate-Links gekennzeichnet.
              </p>
              <p>
                Wenn du einen solchen Link anklickst, wirst du zu einer Website von Amazon weitergeleitet.
                Der Affiliate-Link enthält eine Partnerkennung, anhand derer Amazon erkennen kann, dass du
                über unsere Website zu Amazon gelangt bist.
              </p>
              <p>Amazon kann beim Anklicken des Links insbesondere folgende Daten verarbeiten:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>deine IP-Adresse,</li>
                <li>Datum und Uhrzeit des Zugriffs,</li>
                <li>Browser- und Geräteinformationen,</li>
                <li>Informationen über die zuvor besuchte Seite sowie</li>
                <li>die im Link enthaltene Partnerkennung.</li>
              </ul>
              <p>
                Nach dem Anklicken des Links richtet sich die weitere Datenverarbeitung nach den
                Datenschutzbestimmungen von Amazon. Auf diese Datenverarbeitung haben wir keinen maßgeblichen
                Einfluss.
              </p>
              <p>
                Wenn du über einen Affiliate-Link eine qualifizierte Bestellung tätigst, können wir von Amazon
                eine Provision erhalten. Für dich entstehen dadurch keine zusätzlichen Kosten.
              </p>
              <p>
                Wir erhalten von Amazon grundsätzlich keine Informationen wie deinen Namen, deine Anschrift,
                deine Zahlungsdaten oder sonstige Angaben, durch die wir dich unmittelbar als Käuferin oder
                Käufer identifizieren können. Amazon kann uns jedoch statistische beziehungsweise
                zusammengefasste Informationen über vermittelte Klicks, Bestellungen und Provisionen zur
                Verfügung stellen.
              </p>
              <p>
                Die Einbindung der Affiliate-Links und die Auswertung der daraus resultierenden, uns von
                Amazon zur Verfügung gestellten Provisionsinformationen erfolgen auf Grundlage von Art. 6
                Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse besteht in der Finanzierung unseres
                redaktionellen Angebots.
              </p>
              <p>
                Eine Datenübertragung an Amazon findet über den Affiliate-Link grundsätzlich erst statt,
                wenn du den entsprechenden Link aktiv anklickst.
              </p>
            </PrivacySection>

            <PrivacySection title="8. Keine automatisierte Entscheidungsfindung">
              <p>
                Wir verwenden deine personenbezogenen Daten nicht für eine ausschließlich automatisierte
                Entscheidungsfindung einschließlich Profiling im Sinne von Art. 22 DSGVO.
              </p>
            </PrivacySection>

            <PrivacySection title="9. Deine Rechte">
              <PrivacySubheading>Recht auf Auskunft</PrivacySubheading>
              <p>Du hast das Recht, Auskunft darüber zu verlangen, ob und welche personenbezogenen Daten wir über dich verarbeiten.</p>
              <PrivacySubheading>Recht auf Berichtigung</PrivacySubheading>
              <p>Du hast das Recht, die Berichtigung unrichtiger personenbezogener Daten sowie die Vervollständigung unvollständiger Daten zu verlangen.</p>
              <PrivacySubheading>Recht auf Löschung</PrivacySubheading>
              <p>Du kannst unter den gesetzlichen Voraussetzungen die Löschung deiner personenbezogenen Daten verlangen.</p>
              <PrivacySubheading>Recht auf Einschränkung der Verarbeitung</PrivacySubheading>
              <p>Du kannst unter den gesetzlichen Voraussetzungen verlangen, dass die Verarbeitung deiner personenbezogenen Daten eingeschränkt wird.</p>
              <PrivacySubheading>Recht auf Datenübertragbarkeit</PrivacySubheading>
              <p>Soweit die gesetzlichen Voraussetzungen vorliegen, hast du das Recht, personenbezogene Daten, die du uns bereitgestellt hast, in einem strukturierten, gängigen und maschinenlesbaren Format zu erhalten oder deren Übermittlung an einen anderen Verantwortlichen zu verlangen.</p>
              <PrivacySubheading>Recht auf Widerruf einer Einwilligung</PrivacySubheading>
              <p>Eine erteilte Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung bleibt davon unberührt.</p>
              <PrivacySubheading>Recht auf Widerspruch</PrivacySubheading>
              <p>Werden deine personenbezogenen Daten auf Grundlage von Art. 6 Abs. 1 lit. e oder lit. f DSGVO verarbeitet, hast du das Recht, aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit gegen die Verarbeitung Widerspruch einzulegen.</p>
              <p>Werden personenbezogene Daten für Direktwerbung verarbeitet, kannst du dieser Verarbeitung jederzeit ohne Angabe von Gründen widersprechen.</p>
              <PrivacySubheading>Recht auf Beschwerde</PrivacySubheading>
              <p>Du hast das Recht, dich bei einer Datenschutzaufsichtsbehörde zu beschweren. Du kannst dich insbesondere an die Datenschutzaufsichtsbehörde deines gewöhnlichen Aufenthaltsortes, deines Arbeitsplatzes oder des Ortes des vermuteten Datenschutzverstoßes wenden.</p>
            </PrivacySection>

            <PrivacySection title="10. Pflicht zur Bereitstellung personenbezogener Daten">
              <p>Beim rein informatorischen Besuch dieser Website bist du nicht verpflichtet, uns aktiv personenbezogene Daten zur Verfügung zu stellen.</p>
              <p>Die Verarbeitung bestimmter technischer Verbindungsdaten ist jedoch erforderlich, damit die Website über das Internet aufgerufen und sicher bereitgestellt werden kann. Ohne diese technische Verarbeitung kann die Website gegebenenfalls nicht oder nicht vollständig angezeigt werden.</p>
            </PrivacySection>

            <PrivacySection title="11. Empfänger personenbezogener Daten">
              <p>Personenbezogene Daten werden nur an Dritte übermittelt, wenn dies zur Bereitstellung der Website erforderlich ist, eine gesetzliche Verpflichtung besteht, du eingewilligt hast oder eine andere rechtliche Grundlage die Weitergabe erlaubt.</p>
              <p>Mögliche Empfänger sind insbesondere:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>unser Hostinganbieter,</li>
                <li>technische Dienstleister,</li>
                <li>IT- und Sicherheitsdienstleister,</li>
                <li>Behörden und öffentliche Stellen bei einer gesetzlichen Verpflichtung sowie</li>
                <li>externe Empfänger, die du durch das Anklicken eines Links selbst aufrufst.</li>
              </ul>
              <p>Soweit Dienstleister personenbezogene Daten in unserem Auftrag verarbeiten, werden sie im Rahmen der gesetzlichen Vorgaben vertraglich verpflichtet.</p>
            </PrivacySection>

            <PrivacySection title="12. Speicherdauer">
              <p>Soweit in dieser Datenschutzerklärung keine besondere Speicherdauer genannt wird, verarbeiten wir personenbezogene Daten nur so lange, wie dies für den jeweiligen Zweck erforderlich ist.</p>
              <p>Anschließend werden die Daten gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten, berechtigten Interessen oder sonstigen rechtlichen Gründe für eine weitere Speicherung bestehen.</p>
            </PrivacySection>

            <PrivacySection title="13. Änderung dieser Datenschutzerklärung">
              <p>Wir behalten uns vor, diese Datenschutzerklärung anzupassen, wenn sich unsere Website, die eingesetzten Dienste oder die gesetzlichen Anforderungen ändern.</p>
              <p>Es gilt die jeweils auf dieser Website veröffentlichte Fassung.</p>
              <p className="pt-4 font-medium">Stand: 13. Juli 2026</p>
            </PrivacySection>
          </div>
        </div>
      </article>
    </BlogShell>
  )
}
