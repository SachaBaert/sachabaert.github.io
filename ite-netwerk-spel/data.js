/* Storingsdienst · IT Essentials les 5 (HOGENT) · inhoud van het spel */
window.N5 = {

/* ---------- Ronde 1: Straatwerk (adressen) ---------- */
ipCards: [
  { s: "<code>ipconfig</code> op een Windows-host toont:", o2: "IPv4 Address . . . : 169.254.77.12\nSubnet Mask . . . . : 255.255.0.0\nDefault Gateway . . : ", q: "Wat weet je meteen?",
    o: ["De host staat op DHCP maar kreeg geen antwoord van een DHCP-server (APIPA)", "De host heeft een vast adres gekregen van de router", "De DNS-server is onbereikbaar, de rest werkt"], a: 0,
    e: "169.254.x.x is een <b>APIPA</b>-adres: de host vroeg via DHCP een adres, kreeg geen antwoord en gaf zichzelf een noodadres. Oplossing: op een netwerk met DHCP zetten of een vast adres instellen." },
  { s: "Een host heeft IP-adres en subnetmasker, maar het veld <b>Default Gateway</b> is leeg.", q: "Wat lukt er niet?",
    o: ["Andere netwerken bereiken, zoals het internet", "Hosts in hetzelfde netwerk bereiken", "Zijn eigen IP-adres pingen"], a: 0,
    e: "Binnen het eigen netwerk volstaan IP-adres en masker. De <b>gateway</b> is de uitvalsweg naar andere netwerken. Op VMnet1 laat je hem bewust leeg: daar is geen router." },
  { s: "<code>ping 8.8.8.8</code> lukt. <code>ping hogent.be</code> geeft <i>Ping request could not find host hogent.be</i>.", q: "Waar zit het probleem?",
    o: ["Bij DNS: de naam wordt niet omgezet", "Bij de gateway: er is geen internet", "Bij de netwerkkaart: kabel los"], a: 0,
    e: "8.8.8.8 antwoordt, dus netwerk en gateway werken. Alleen de naam lukt niet: een <b>DNS</b>-probleem. Controleer de DNS-server in <code>ipconfig /all</code> en test met <code>nslookup hogent.be</code>." },
  { s: "Je collega wil de netwerkprinter op DHCP laten staan.", q: "Wat raad je aan, en waarom?",
    o: ["Een vast adres (of reservatie): iedereen moet de printer altijd op hetzelfde adres vinden", "DHCP: dan krijgt hij altijd hetzelfde adres", "APIPA: dat is het veiligst voor printers"], a: 0,
    e: "Servers, routers en printers moeten altijd op hetzelfde adres te vinden zijn: <b>vast adres</b> (of een reservatie op de DHCP-server). Met DHCP kan het adres veranderen." },
  { s: "<code>ipconfig /all</code> toont: <code>DHCP Enabled: Yes</code>, <code>DHCP Server: 192.168.125.254</code>, <code>Default Gateway: 192.168.125.2</code>.", q: "Wie deelde dit adres uit?",
    o: ["De DHCP-dienst van VMware op het NAT-netwerk VMnet8", "De Windows-host zelf (APIPA)", "De DNS-server op 192.168.125.2"], a: 0,
    e: "192.168.125.0/24 is volgens de HOGENT-afspraken <b>VMnet8 (NAT)</b>. Daar draait een DHCP-dienst van VMware; .2 is de NAT-gateway." },
  { s: "Welke instelling is <b>het telefoonboek</b> van een host: zet namen zoals hogent.be om naar IP-adressen?", q: "Kies de instelling.",
    o: ["DNS-server", "Standaardgateway", "Subnetmasker"], a: 0,
    e: "De <b>DNS-server</b> zet namen om naar IP-adressen. De gateway is de uitvalsweg, het masker bepaalt welk deel het netwerk aanduidt." },
  { s: "Je ziet het MAC-adres <code>00-0C-29-3A-5B-7C</code>.", q: "Wat vertelt de eerste helft (<code>00-0C-29</code>)?",
    o: ["De fabrikant: hier VMware, dus een virtuele netwerkkaart", "Het netwerk waarin de host zit", "Het IP-adres van de gateway"], a: 0,
    e: "De eerste helft van een MAC-adres duidt de fabrikant aan. <code>00-0C-29</code> is VMware." },
  { s: "Welk adres is een <b>privaat</b> IP-adres, niet rechtstreeks bereikbaar vanaf het internet?", q: "Kies het adres.",
    o: ["172.20.4.9", "172.40.4.9", "8.8.4.4"], a: 0,
    e: "Private bereiken: 10.0.0.0/8, <b>172.16.0.0/12</b> (172.16–172.31) en 192.168.0.0/16. 172.40 valt daarbuiten." }
],

/* ---------- Ronde 2: Kabelkast (VMware) ---------- */
sockets: [
  { id: "b", n: "Bridged", v: "VMnet0", c: "#14799B", d: "rechtstreeks op het echte netwerk" },
  { id: "n", n: "NAT", v: "VMnet8", c: "#919E2C", d: "192.168.125.0/24 · DHCP · gateway .2" },
  { id: "h", n: "Host-only", v: "VMnet1", c: "#7C5EAC", d: "192.168.100.0/24 · geen DHCP · geen host-adapter" },
  { id: "h2", n: "Host-only", v: "VMnet2", c: "#EB6008", d: "172.16.0.0/16 · voor latere vakken" }
],
plugs: [
  { s: "De VM moet <b>updates downloaden</b>, maar collega's op het schoolnetwerk mogen hem <b>niet zien</b>.", a: "n", e: "<b>NAT</b>: de VM bereikt het internet via je laptop, maar is van buitenaf niet bereikbaar. De veilige standaard." },
  { s: "Twee VM's moeten een <b>verdacht programma</b> testen. Niets mag het internet of je laptop bereiken.", a: "h", e: "<b>Host-only VMnet1</b> (zonder host-adapter en zonder DHCP): een afgesloten netwerk tussen VM's." },
  { s: "Je VM draait een <b>webserver</b> die collega's in het echte LAN moeten kunnen openen.", a: "b", e: "<b>Bridged</b>: de VM hangt als volwaardige computer op het fysieke netwerk, bereikbaar in beide richtingen." },
  { s: "Labo 5: de Linux-VM en W11_64 moeten elkaar zien in een <b>afgesloten labonetwerk</b> met vaste adressen.", a: "h", e: "Beide op <b>VMnet1</b> (host-only, 192.168.100.0/24), met vaste adressen .10 en .11." },
  { s: "Vóór labo 5 moet de Linux-VM nog <code>smbclient</code> en <code>cifs-utils</code> <b>installeren</b>.", a: "n", e: "Installeren vraagt internet: eerst op <b>NAT</b>, dan pas naar VMnet1. Op host-only is er geen internet." },
  { s: "Je wil later <b>je eigen DHCP-server</b> bouwen zonder dat VMware ermee botst.", a: "h", e: "Op <b>VMnet1</b> staat de DHCP-dienst van VMware bewust uit. Op NAT zou VMware's DHCP botsen met de jouwe." },
  { s: "Thuis moet de VM een adres krijgen van <b>je eigen thuisrouter</b>, net als je gsm.", a: "b", e: "<b>Bridged</b>: de VM vraagt zijn adres aan de DHCP-server van het echte netwerk, dus je thuisrouter." },
  { s: "Een nieuwe VM heeft <b>internet nodig</b> en je weet nog niet wat hij gaat doen. Wat is de veilige standaard?", a: "n", e: "<b>NAT</b> is de veilige standaard: internet ja, zichtbaar van buitenaf nee." },
  { s: "De opgave van een later vak zegt: werk in het netwerk <b>172.16.0.0/16</b>, zonder DHCP.", a: "h2", e: "Volgens de HOGENT-afspraken is dat <b>VMnet2</b> (host-only, 172.16.0.0/16, geen DHCP, geen host-adapter)." },
  { s: "Een <b>netwerkprinter</b> in het echte LAN moet scans rechtstreeks naar de VM kunnen sturen.", a: "b", e: "Toestellen in het echte LAN kunnen een VM alleen rechtstreeks bereiken als hij <b>Bridged</b> is. Achter NAT is hij onzichtbaar." }
],
vmq: [
  { s: "Een VM staat op <b>VMnet8 (NAT)</b> volgens de HOGENT-afspraken, met DHCP aan in de VM.", q: "Welk adres krijgt hij ongeveer?", o: ["192.168.125.x/24 met gateway 192.168.125.2", "192.168.100.x/24 zonder gateway", "169.254.x.x"], a: 0, e: "Op VMnet8 deelt de DHCP-dienst van VMware adressen uit in <b>192.168.125.0/24</b>, met gateway en DNS <b>192.168.125.2</b>." },
  { s: "Een Windows-VM staat op DHCP en je zet hem op <b>VMnet1</b> (HOGENT: geen DHCP).", q: "Welk adres krijgt hij?", o: ["169.254.x.x (APIPA)", "192.168.100.1", "192.168.125.x"], a: 0, e: "Op VMnet1 is er geen DHCP-server. Windows gaf zichzelf een <b>APIPA</b>-adres. Stel een vast adres in." },
  { s: "VM A zit op <b>VMnet1</b> met 192.168.100.10/24. VM B zit op <b>VMnet2</b> met 192.168.100.11/24.", q: "Kunnen ze elkaar pingen?", o: ["Nee: ze hangen aan een andere virtuele switch", "Ja: het netwerkdeel is gelijk", "Alleen als de firewall uit staat"], a: 0, e: "De netwerkmodus is de <b>kabel</b>. Andere VMnet = andere switch: geen verbinding, ook met een correct adres." },
  { s: "Je staat op het punt <b>Restore Defaults</b> te klikken in de Virtual Network Editor.", q: "Wat doe je eerst?", o: ["Exporteren: Restore Defaults wist je eigen netwerken", "De VM's verwijderen", "VMware herinstalleren"], a: 0, e: "Met een <b>export</b> (.vmnetcfg) zet je je eigen configuratie met Import in één keer terug." },
  { s: "Waarom staat bij VMnet1 het vinkje <b>Connect a host virtual adapter</b> uit?", q: "Kies de reden.", o: ["Je laptop zelf zit dan niet op het labonetwerk: wat je in het labo doet, raakt je echte pc niet", "Anders werkt NAT niet meer", "Omdat host-only dan sneller is"], a: 0, e: "Zonder host-adapter is je laptop geen deel van VMnet1: het labo blijft echt afgesloten." }
],

/* ---------- Ronde 3: Twee sloten ---------- */
names: ["Lies", "Tom", "remotehelp", "Fien", "Jens", "Nora", "Arne", "Yasmine"],
groups: ["Verkoop", "Boekhouding", "RemoteControl", "Helpdesk", "Magazijn"],
shares: ["Verkoop", "Archief", "Remote", "Publiek", "Projecten", "Facturen"],

/* ---------- Ronde 4: Storingsdienst ---------- */
ladder0: ["Symptoom", "exacte commando en foutmelding van de gebruiker: wat gaat er mis?"],
ladder: [
  ["Kabel", "zelfde VMnet? adapter Connected?"],
  ["Adres", "juist adres en masker, zelfde netwerkdeel? (169.254 = geen DHCP)"],
  ["Bereikbaar", "ping in beide richtingen"],
  ["Firewall", "profiel Public? regels voor ping en bestandsdeling aan?"],
  ["Dienst", "draait de service Server?"],
  ["Rechten", "gebruiker en wachtwoord, share- én NTFS-machtigingen"],
  ["Client", "juist pad, juiste syntax, pakket geïnstalleerd?"]
],
faults: [
  { id: "vmnet", tr: 1, m: "Sinds de pauze kan ik vanaf de Linux-pc niet meer aan de map Remote. Ik heb zelf niets veranderd.", fix: "De netwerkadapter van W11_64 terug op Custom: VMnet1 zetten",
    e: "W11_64 hing op <b>VMnet2</b>: een andere virtuele switch. Het adres was correct, maar zonder ‘kabel’ naar dezelfde switch komt er niets aan. Trede 1, kabel." },
  { id: "conn", tr: 1, m: "De Linux-pc vindt de Windows-pc niet meer. Op Windows zie ik een kruisje op het netwerkicoon.", fix: "Connected (en Connect at power on) aanvinken bij de netwerkadapter van W11_64",
    e: "<code>ipconfig</code> toonde <b>Media disconnected</b>: de virtuele kabel zat niet in. Trede 1, kabel." },
  { id: "apipa", tr: 2, m: "Na de herinstallatie van de netwerkinstellingen op Windows kan Linux de share niet meer bereiken.", fix: "Een vast IP-adres 192.168.100.11/24 instellen op W11_64",
    e: "Windows stond terug op DHCP en kreeg op VMnet1 (geen DHCP) een <b>APIPA</b>-adres 169.254.x.x. Trede 2, adres." },
  { id: "net", tr: 2, m: "Een collega heeft ‘even’ het IP-adres van de Windows-pc aangepast. Sindsdien werkt niets meer vanaf Linux.", fix: "Het IP-adres van W11_64 corrigeren naar 192.168.100.11/24",
    e: "Windows had <b>192.168.10.11</b>: netwerkdeel 192.168.10 ≠ 192.168.100. Zonder router praten ze niet met elkaar. Trede 2, adres." },
  { id: "public", tr: 4, m: "Vanaf Windows kan ik Linux pingen, maar andersom niet, en de share opent niet.", fix: "Het netwerkprofiel van W11_64 op Private zetten (File and printer sharing staat aan voor Private)",
    e: "VMnet1 heeft geen gateway: Windows gaf het profiel <b>Public</b> en blokkeert inkomende ping en SMB. Kabel en adres zijn in orde (ping de andere richting lukt). Trede 4, firewall." },
  { id: "rules", tr: 4, m: "Het netwerkprofiel staat op Private, toch antwoordt de Windows-pc niet op een ping van Linux.", fix: "File and printer sharing aanzetten voor het profiel Private",
    e: "Het profiel was Private, maar de regels <b>File and Printer Sharing</b> (Echo Request en SMB-In) stonden uit. Trede 4, firewall." },
  { id: "server", tr: 5, m: "Ping werkt in beide richtingen, maar de share Remote opent niet meer vanaf Linux.", fix: "De service Server (LanmanServer) starten en het opstarttype op Automatic zetten",
    e: "Netwerk en firewall werken, maar de dienst die SMB aanbiedt, de service <b>Server</b>, stond stil: <i>NT_STATUS_CONNECTION_REFUSED</i>. Trede 5, dienst." },
  { id: "pw", tr: 6, m: "Ik krijg de share niet open vanaf Linux. Het wachtwoord heb ik vorige week gewijzigd.", fix: "Het juiste wachtwoord van remotehelp gebruiken (of het opnieuw instellen op W11_64)",
    e: "De server antwoordt, maar de aanmelding faalt: <b>NT_STATUS_LOGON_FAILURE</b>. Trede 6, rechten (aanmelding)." },
  { id: "share", tr: 6, m: "Ik kan Remote openen en lezen, maar opslaan lukt niet: Permission denied.", fix: "De share-machtiging van Remote op Everyone: Change zetten",
    e: "NTFS gaf Modify (via RemoteControl), maar de <b>share</b> gaf alleen Read. Via het netwerk geldt het strengste van de twee. Trede 6, rechten." },
  { id: "ntfs", tr: 6, m: "Ik kan Remote koppelen, maar ik zie zelfs de inhoud niet. Er is gisteren iets veranderd aan de groepen.", fix: "remotehelp opnieuw lid maken van de groep RemoteControl",
    e: "remotehelp zat niet meer in <b>RemoteControl</b>, de enige groep met NTFS-rechten op Remote. De share laat hem binnen, NTFS niet. Trede 6, rechten." },
  { id: "cifs", tr: 7, m: "Ik volg het labo, maar het mount-commando geeft een vreemde fout over een ‘helper program’.", fix: "De Linux-VM even op NAT zetten, cifs-utils installeren en terug naar VMnet1",
    e: "<code>mount -t cifs</code> heeft het pakket <b>cifs-utils</b> nodig. Op VMnet1 is er geen internet: eerst installeren op NAT. Trede 7, client." },
  { id: "slash", tr: 7, m: "smbclient geeft een fout, maar ik heb het pad exact overgenomen uit Verkenner op Windows.", fix: "In Linux gewone slashes gebruiken: //192.168.100.11/Remote",
    e: "Windows gebruikt backslashes (<code>\\\\server\\share</code>), Linux gewone slashes (<code>//server/share</code>). De bash-shell at de backslashes op. Trede 7, client." },
  { id: "typo", tr: 7, m: "Ik krijg een foutmelding als ik de share open. Ik typ toch gewoon de naam die de lesgever zei?", fix: "De juiste sharenaam gebruiken: Remote",
    e: "<b>NT_STATUS_BAD_NETWORK_NAME</b>: de server antwoordt en de aanmelding lukt, maar een share met die naam bestaat niet (Remot). Trede 7, client." }
],
badFix: { t: "De Windows-firewall volledig uitschakelen", e: "Dan staat alles open, ook diensten die je niet wil delen, en dat blijft zo als de laptop later op een openbaar netwerk komt. Zet alleen open wat nodig is (least privilege)." },

/* ---------- Info ---------- */
info: [
  { id: "ip", t: "IP-instellingen", h: "<table class='t'><tr><th>Instelling</th><th>Voorbeeld</th><th>Waarvoor</th></tr><tr><td>IP-adres</td><td>192.168.100.11</td><td>adres van de host</td></tr><tr><td>Subnetmasker</td><td>255.255.255.0 = /24</td><td>welk deel is het netwerk</td></tr><tr><td>Standaardgateway</td><td>192.168.125.2</td><td>router naar andere netwerken</td></tr><tr><td>DNS-server</td><td>192.168.125.2</td><td>namen → IP-adressen</td></tr></table><p><b>Zelfde netwerk?</b> /24: eerste drie getallen gelijk · /16: eerste twee · /8: eerste.</p><p><b>Privaat</b>: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.</p><p><b>DHCP</b> deelt adressen uit (DORA). <b>169.254.x.x</b> (APIPA) = geen DHCP-server bereikt.</p>" },
  { id: "vm", t: "VMware-netwerken", h: "<table class='t'><tr><th>Modus</th><th>VMnet</th><th>Internet</th><th>Van buitenaf</th></tr><tr><td>Bridged</td><td>VMnet0</td><td>ja</td><td>ja</td></tr><tr><td>NAT</td><td>VMnet8</td><td>ja</td><td>nee</td></tr><tr><td>Host-only</td><td>VMnet1</td><td>nee</td><td>alleen VM's op hetzelfde VMnet</td></tr></table><table class='t'><tr><th>HOGENT</th><th>Subnet</th><th>Host-adapter</th><th>DHCP</th></tr><tr><td>VMnet1</td><td>192.168.100.0/24</td><td>uit</td><td>uit</td></tr><tr><td>VMnet2</td><td>172.16.0.0/16</td><td>uit</td><td>uit</td></tr><tr><td>VMnet3</td><td>10.0.0.0/8</td><td>uit</td><td>uit</td></tr><tr><td>VMnet8 (NAT)</td><td>192.168.125.0/24, gateway .2</td><td>aan</td><td>aan</td></tr></table><p>Netwerkmodus = welke <b>kabel</b>, niet welk IP-adres. Ander VMnet = geen verbinding.</p>" },
  { id: "test", t: "Testen en firewall", h: "<table class='t'><tr><th>ping-uitvoer</th><th>Betekenis</th></tr><tr><td>Reply from … TTL=…</td><td>in orde</td></tr><tr><td>Request timed out / 100% packet loss</td><td>host uit, ander netwerk, of firewall</td></tr><tr><td>Destination host unreachable</td><td>eigen host weet de weg niet (ander netwerk, geen gateway)</td></tr><tr><td>could not find host</td><td>DNS-probleem</td></tr></table><p><b>Profiel Public</b> (onbekend netwerk, bv. VMnet1 zonder gateway): inkomende ping en bestandsdeling geblokkeerd. <b>Private</b>: je kan File and printer sharing aanzetten.</p><pre>Get-NetConnectionProfile\nSet-NetConnectionProfile -InterfaceAlias 'Ethernet0' -NetworkCategory Private\nGet-NetFirewallRule -DisplayGroup 'File and Printer Sharing'</pre>" },
  { id: "smb", t: "SMB en machtigingen", h: "<p>UNC-pad in Windows: <code>\\\\192.168.100.11\\Remote</code>. In Linux: <code>//192.168.100.11/Remote</code>.</p><p><b>Twee sloten</b>: via het netwerk gelden share- én NTFS-machtigingen; het <b>strengste</b> wint. Lokaal aangemeld geldt alleen NTFS.</p><table class='t'><tr><th>Share</th><th>NTFS</th><th>Netwerk</th><th>Lokaal</th></tr><tr><td>Read</td><td>Modify</td><td>lezen</td><td>wijzigen</td></tr><tr><td>Change</td><td>Read</td><td>lezen</td><td>lezen</td></tr><tr><td>Change</td><td>Modify</td><td>wijzigen</td><td>wijzigen</td></tr><tr><td>Full Control</td><td>geen</td><td>niets</td><td>niets</td></tr></table><p>Zo doen beheerders het: share ruim (Change of Full Control), NTFS streng.</p><pre>smbclient -L //192.168.100.11 -U remotehelp\nsudo mount -t cifs //192.168.100.11/Remote /mnt/remote -o username=remotehelp</pre>" },
  { id: "ladder", t: "Diagnoseladder", h: "<p><b>0 Symptoom</b>: vraag eerst het exacte commando en de volledige foutmelding. Die zegt wat er misgaat, niet waarom.</p><ol><li><b>Kabel</b>: zelfde VMnet, adapter Connected?</li><li><b>Adres</b>: juist adres en masker, zelfde netwerkdeel? (169.254 = geen DHCP)</li><li><b>Bereikbaar</b>: ping in beide richtingen</li><li><b>Firewall</b>: profiel Public? regels voor ping en bestandsdeling aan?</li><li><b>Dienst</b>: draait de service Server?</li><li><b>Rechten</b>: gebruiker en wachtwoord, share- én NTFS-machtigingen</li><li><b>Client</b>: juist pad, syntax, pakket geïnstalleerd?</li></ol><p>Van onder naar boven. De eerste trede die faalt, is je probleem. Verander één ding en test opnieuw.</p><table class='t'><tr><th>Foutmelding</th><th>Trede</th></tr><tr><td>NT_STATUS_HOST_UNREACHABLE</td><td>1–2</td></tr><tr><td>NT_STATUS_IO_TIMEOUT</td><td>4 (firewall)</td></tr><tr><td>NT_STATUS_CONNECTION_REFUSED</td><td>5 (dienst)</td></tr><tr><td>NT_STATUS_LOGON_FAILURE</td><td>6 (aanmelding)</td></tr><tr><td>NT_STATUS_BAD_NETWORK_NAME</td><td>7 (sharenaam)</td></tr></table>" },
  { id: "waarom", t: "Waarom…?", h: "<p><b>Waarom geen gateway en DNS op VMnet1?</b> Er is geen router en geen DNS-server: de VM's vinden elkaar op IP-adres.</p><p><b>Waarom pingt Windows Linux wel en niet omgekeerd?</b> Windows blokkeert inkomende ping op een Public-netwerk; Ubuntu heeft standaard geen actieve firewall.</p><p><b>Waarom niet gewoon de firewall uitzetten?</b> Dan staat alles open, ook als de laptop later op een openbaar netwerk komt. Open alleen wat nodig is.</p><p><b>Waarom de share ruim en NTFS streng?</b> NTFS geldt lokaal én via het netwerk en is fijner: zo regel je toegang op één plek.</p><p><b>Waarom eerst installeren en dan isoleren?</b> Op VMnet1 is er geen internet: pakketten installeer je terwijl de VM nog op NAT staat.</p><p><b>Waarom van onder naar boven?</b> Als de kabel niet zit, heeft zoeken naar rechten geen zin. De eerste trede die faalt, is je probleem.</p>" }
]
};
