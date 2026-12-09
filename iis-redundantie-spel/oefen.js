window.POOL=[
 {
  "id": 1,
  "t": "IIS",
  "s": "WEB01 (10.0.30.10) draait IIS. Op WEB01 toont http://localhost de standaardpagina. CL01 in het clientnetwerk 10.0.10.0/24 krijgt een time-out op http://10.0.30.10.",
  "q": "Wat ontbreekt het meest waarschijnlijk?",
  "a": "Een pfSense-regel die verkeer van het clientnetwerk naar WEB01 op TCP 80 toelaat",
  "aw": "Een time-out betekent dat het pakket nergens aankomt of stilgevallen is. Een firewall die stil blokkeert past daarbij.",
  "w": [
   {
    "o": "Een A-record voor WEB01 in DNS",
    "why": "Er wordt rechtstreeks een IP-adres gebruikt. DNS speelt dan geen rol."
   },
   {
    "o": "Een hostnaam in de IIS-binding",
    "why": "Een bindingsfout geeft een HTTP-foutpagina (bv. 400), geen time-out."
   },
   {
    "o": "Een eigen application pool voor de site",
    "why": "Een pool-probleem geeft een 503-pagina; de verbinding zou dus wel tot stand komen."
   }
  ]
 },
 {
  "id": 2,
  "t": "IIS",
  "s": "Site Intranet heeft de binding http *:80:intranet.demo.local. Default Web Site is gestopt. Het A-record intranet.demo.local → 10.0.30.10 klopt en poort 80 is bereikbaar.",
  "q": "Wat toont de browser op CL01 bij http://10.0.30.10?",
  "a": "400 Bad Request met de melding Invalid Hostname",
  "aw": "De Host-header is het IP-adres. Geen enkele binding past bij die hostnaam, dus weigert IIS de aanvraag met 400.",
  "w": [
   {
    "o": "De pagina van de site Intranet",
    "why": "Die site antwoordt alleen op de hostnaam intranet.demo.local, niet op het IP-adres."
   },
   {
    "o": "404 Not Found",
    "why": "404 betekent dat een site antwoordt maar de pagina niet vindt. Hier past geen enkele site."
   },
   {
    "o": "Een time-out",
    "why": "De poort is bereikbaar, dus er komt wel een antwoord terug."
   }
  ]
 },
 {
  "id": 3,
  "t": "IIS",
  "s": "Op één IIS-server staan meerdere websites. Alle verkeer komt binnen op hetzelfde IP-adres en poort 80.",
  "q": "Wat bepaalt welke site de aanvraag verwerkt?",
  "a": "De binding met protocol, poort en hostnaam (Host-header)",
  "aw": "IIS vergelijkt de aanvraag met de bindings van alle sites en kiest de site waarvan de binding past.",
  "w": [
   {
    "o": "Het A-record in DNS",
    "why": "DNS levert enkel het IP-adres. Twee namen kunnen naar hetzelfde IP-adres wijzen."
   },
   {
    "o": "Een pfSense-alias",
    "why": "De firewall kijkt naar IP-adres en poort, niet naar de hostnaam in de HTTP-aanvraag."
   },
   {
    "o": "De application pool",
    "why": "De pool verwerkt de aanvraag pas nadat de site gekozen is."
   }
  ]
 },
 {
  "id": 4,
  "t": "DMZ",
  "s": "pfSense heeft drie interfaces: CLIENT (10.0.10.1), SERVER (10.0.20.1) en DMZ (10.0.30.1). CL01 start een verbinding naar WEB01 in de DMZ.",
  "q": "Op welke interface hoort de pass-regel?",
  "a": "CLIENT",
  "aw": "Een regel geldt op de interface waar het eerste pakket binnenkomt. CL01 start de verbinding, dus op CLIENT.",
  "w": [
   {
    "o": "DMZ",
    "why": "Daar komt verkeer binnen dat WEB01 start; antwoordverkeer volgt via de state."
   },
   {
    "o": "SERVER",
    "why": "Geen van beide systemen zit in het servernetwerk."
   },
   {
    "o": "WAN",
    "why": "Het verkeer komt niet van buiten."
   }
  ]
 },
 {
  "id": 5,
  "t": "DMZ",
  "s": "Een organisatie plaatst een webserver die bereikbaar is voor veel gebruikers naast de domain controller in hetzelfde netwerk.",
  "q": "Wat is het belangrijkste bezwaar?",
  "a": "Wordt de webserver aangevallen, dan staat de aanvaller meteen in hetzelfde netwerk als de domain controller",
  "aw": "Een DMZ houdt een gecompromitteerde publieke server weg van interne systemen en laat pfSense het verkeer begrenzen.",
  "w": [
   {
    "o": "IIS werkt niet naast Active Directory",
    "why": "IIS draait zonder problemen in hetzelfde netwerk; het bezwaar is veiligheid."
   },
   {
    "o": "Een DMZ maakt HTTPS overbodig",
    "why": "HTTPS en netwerksegmentatie lossen verschillende problemen op."
   },
   {
    "o": "Webservers krijgen in een servernetwerk geen IP-adres",
    "why": "Een IP-adres kan overal toegekend worden; dit is geen reden."
   }
  ]
 },
 {
  "id": 6,
  "t": "IIS",
  "s": "Op WEB01 geeft (Invoke-WebRequest http://localhost -UseBasicParsing).StatusCode de waarde 200.",
  "q": "Wat bewijst dit?",
  "a": "IIS en de site antwoorden lokaal; het zegt niets over DNS, firewall of bereikbaarheid vanaf de client",
  "aw": "Localhost blijft binnen de server. De rest van de keten is niet getest.",
  "w": [
   {
    "o": "Dat de client de site kan openen",
    "why": "De client moet nog door DNS, route, firewall en poort."
   },
   {
    "o": "Dat het A-record in DNS klopt",
    "why": "Localhost gebruikt geen DNS."
   },
   {
    "o": "Dat HTTPS correct is ingesteld",
    "why": "Er is enkel HTTP getest."
   }
  ]
 },
 {
  "id": 7,
  "t": "HTTPS",
  "s": "De site gebruikt een self-signed certificaat voor intranet.demo.local. Het is geldig tot 2027, de naam klopt en poort 443 is bereikbaar. De browser toont toch een waarschuwing.",
  "q": "Wat is de oorzaak?",
  "a": "De client vertrouwt de uitgever niet",
  "aw": "Self-signed is door de server zelf ondertekend. Geen vertrouwde CA, dus de keten is niet vertrouwd.",
  "w": [
   {
    "o": "Het certificaat is verlopen",
    "why": "De geldigheid loopt tot 2027."
   },
   {
    "o": "De naam in het certificaat komt niet overeen",
    "why": "De naam klopt volgens de situatie."
   },
   {
    "o": "Poort 443 wordt geblokkeerd",
    "why": "Dan zou er een time-out zijn, geen certificaatwaarschuwing."
   }
  ]
 },
 {
  "id": 8,
  "t": "IIS",
  "s": "De application pool IntranetPool is Stopped. DNS, poort 80 en de binding zijn in orde.",
  "q": "Welke fout krijgt de gebruiker?",
  "a": "503 Service Unavailable",
  "aw": "Zonder draaiende pool kan IIS de aanvraag niet verwerken: 503.",
  "w": [
   {
    "o": "400 Bad Request",
    "why": "400 volgt bij een aanvraag die bij geen binding past."
   },
   {
    "o": "403 Forbidden",
    "why": "403 wijst op ontbrekende rechten."
   },
   {
    "o": "404 Not Found",
    "why": "404 wijst op een ontbrekende pagina of map."
   }
  ]
 },
 {
  "id": 9,
  "t": "IIS",
  "s": "Je wil op één IP-adres en poort 80 twee websites bedienen.",
  "q": "Welke combinatie van bindings werkt?",
  "a": "Intranet *:80:intranet.demo.local en Status *:80:status.demo.local",
  "aw": "De hostnamen verschillen. Elke aanvraag past bij precies één binding.",
  "w": [
   {
    "o": "Intranet *:80: en Status *:80: (beide zonder hostnaam)",
    "why": "Identieke bindings: slechts één site kan starten."
   },
   {
    "o": "Intranet *:80:intranet.demo.local en Status *:80:intranet.demo.local",
    "why": "Dezelfde hostnaam op dezelfde poort is dezelfde binding."
   },
   {
    "o": "Intranet http *:80: en Status https *:80:",
    "why": "HTTPS op poort 80 is niet de standaard en lost het hostnaamprobleem niet op."
   }
  ]
 },
 {
  "id": 10,
  "t": "Testen",
  "s": "CL01 in 10.0.10.0/24 moet nagaan of poort 443 op WEB01 (10.0.30.10) bereikbaar is.",
  "q": "Welk commando op CL01 test dat?",
  "a": "Test-NetConnection 10.0.30.10 -Port 443",
  "aw": "Test-NetConnection controleert of een TCP-verbinding naar de poort lukt.",
  "w": [
   {
    "o": "ping 10.0.30.10",
    "why": "Ping gebruikt ICMP en test geen poort."
   },
   {
    "o": "Resolve-DnsName 10.0.30.10",
    "why": "Dat doet een DNS-opzoeking, geen poortcontrole."
   },
   {
    "o": "Get-Website",
    "why": "Dat toont de sites op de lokale server en test niets vanaf de client."
   }
  ]
 },
 {
  "id": 11,
  "t": "Beveiliging",
  "s": "Op een IIS-site zonder startpagina staat Directory Browsing aan.",
  "q": "Wat is het risico?",
  "a": "Bezoekers zien de inhoud van de map en kunnen bestanden ontdekken",
  "aw": "Zonder default document toont IIS de maplijst. Dat verraadt bestanden.",
  "w": [
   {
    "o": "De site start niet meer",
    "why": "De site start gewoon, maar toont de maplijst."
   },
   {
    "o": "Het verkeer wordt niet versleuteld",
    "why": "Dat heeft met HTTPS te maken, niet met Directory Browsing."
   },
   {
    "o": "De application pool crasht",
    "why": "Directory Browsing beïnvloedt de pool niet."
   }
  ]
 },
 {
  "id": 12,
  "t": "Beveiliging",
  "s": "De pfSense-firewalllog toont: Block 10.0.10.55 → 10.0.30.10:445. Alleen TCP 80 en 443 naar WEB01 zijn toegelaten.",
  "q": "Is dit een fout?",
  "a": "Nee, SMB naar WEB01 hoort niet toegelaten te zijn en valt onder de default deny",
  "aw": "De regels laten enkel 80 en 443 toe. De blokkade is het gewenste gedrag.",
  "w": [
   {
    "o": "Ja, de pass-regel moet naar any worden uitgebreid",
    "why": "Brede regels ondermijnen de beveiliging."
   },
   {
    "o": "Ja, SMB hoort overal open te staan",
    "why": "Een DMZ-server mag niet vrij met interne systemen communiceren."
   },
   {
    "o": "Ja, de regel staat op de verkeerde interface",
    "why": "Dan zou ook poort 80 geblokkeerd zijn."
   }
  ]
 },
 {
  "id": 13,
  "t": "DNS",
  "s": "CL01 gebruikt enkel 10.0.20.10 (DC01) als DNS-server. DC02 (10.0.20.11) heeft ook DNS. De DNS-service op DC01 stopt.",
  "q": "Wat merkt de gebruiker?",
  "a": "Interne namen worden niet meer opgelost, ook al draait DC02",
  "aw": "De client kent DC02 niet als DNS-server. Redundantie werkt enkel als de client beide adressen kent.",
  "w": [
   {
    "o": "DC02 neemt automatisch over",
    "why": "Een client gebruikt alleen de DNS-servers die hij kent."
   },
   {
    "o": "Alle gebruikers worden automatisch afgemeld",
    "why": "Bestaande sessies blijven; het gaat om naamresolutie."
   },
   {
    "o": "AD-replicatie stopt blijvend",
    "why": "Replicatie is niet afhankelijk van de clientinstelling."
   }
  ]
 },
 {
  "id": 14,
  "t": "AD DS",
  "s": "Een domein heeft twee beschrijfbare domain controllers.",
  "q": "Welk model gebruikt Active Directory?",
  "a": "Multi-masterreplicatie: elke beschrijfbare domain controller aanvaardt wijzigingen",
  "aw": "Wijzigingen worden naar de andere domain controllers gerepliceerd.",
  "w": [
   {
    "o": "Master en slave, waarbij alleen de master wijzigt",
    "why": "Dat is niet het model van AD DS."
   },
   {
    "o": "Load balance met een vaste 50/50-verdeling",
    "why": "Dat is een DHCP-failovermodus."
   },
   {
    "o": "Een DFS-namespace met folder targets",
    "why": "Dat is een bestandsdienst."
   }
  ]
 },
 {
  "id": 15,
  "t": "AD DS",
  "s": "Op DC01 is Test.DC01 aangemaakt en op DC02 zichtbaar. Op DC02 is nog niets aangemaakt.",
  "q": "Wat is bewezen?",
  "a": "Replicatie van DC01 naar DC02; de omgekeerde richting is nog niet bewezen",
  "aw": "Eén richting bewijst één richting. Maak ook een object op DC02 en zoek het op DC01.",
  "w": [
   {
    "o": "Multi-masterreplicatie in beide richtingen",
    "why": "Enkel DC01 → DC02 is getest."
   },
   {
    "o": "Dat DNS redundant is",
    "why": "Er is geen DNS-record getest."
   },
   {
    "o": "Dat beide DC's Global Catalog zijn",
    "why": "Dat zie je met andere commando's."
   }
  ]
 },
 {
  "id": 16,
  "t": "DHCP",
  "s": "CL01 heeft een lease van 8 dagen van DC01. De DHCP-service op DC01 stopt en CL01 blijft verbonden met het netwerk.",
  "q": "Bewijst dat dat de failover werkt?",
  "a": "Nee, de bestaande lease blijft geldig en bewijst niets over de partner",
  "aw": "Een geldige lease werkt zonder server. Pas een nieuwe lease via DC02 bewijst failover.",
  "w": [
   {
    "o": "Ja, CL01 werkt dus DC02 heeft overgenomen",
    "why": "CL01 gebruikt zijn eigen lease, niet DC02."
   },
   {
    "o": "Ja, DHCP-failover vernieuwt leases automatisch",
    "why": "Dat gebeurt pas bij de vernieuwing en bewijst niets over nu."
   },
   {
    "o": "Nee, want DHCP heeft geen failover",
    "why": "DHCP-failover bestaat in Windows Server."
   }
  ]
 },
 {
  "id": 17,
  "t": "DHCP",
  "s": "DC01 en DC02 vormen een DHCP-failoverrelatie voor 10.0.10.0/24. De DHCP-service op DC01 is gestopt.",
  "q": "Welke test bewijst failover het sterkst?",
  "a": "ipconfig /release en /renew op CL01, daarna controleren dat DHCP Server 10.0.20.11 is en de lease op DC02 staat",
  "aw": "Een nieuwe aanvraag moet door de partner beantwoord worden, en de server moet dat bevestigen.",
  "w": [
   {
    "o": "Kijken of CL01 nog internet heeft",
    "why": "Dat kan op de oude lease."
   },
   {
    "o": "Get-Service DHCPServer op DC02",
    "why": "Dat toont dat de service draait, niet dat hij een lease uitgaf."
   },
   {
    "o": "ipconfig /renew alleen",
    "why": "Een gewone renew spreekt de oorspronkelijke server aan en kan falen."
   }
  ]
 },
 {
  "id": 18,
  "t": "DHCP",
  "s": "Een DHCP-failoverrelatie gebruikt een instelling Maximum Client Lead Time (MCLT).",
  "q": "Waarvoor dient MCLT?",
  "a": "Ze begrenst hoe lang een partner een lease mag verlengen die de andere partner nog niet kent, zodat adressen niet dubbel worden uitgegeven",
  "aw": "Zo blijven de servers consistent zonder te wachten op elkaar.",
  "w": [
   {
    "o": "Ze bepaalt hoe lang een client een adres mag houden",
    "why": "Dat is de leaseduur."
   },
   {
    "o": "Ze zet de relatie automatisch in Partner Down",
    "why": "Partner Down is een beslissing van de beheerder."
   },
   {
    "o": "Ze verdeelt de belasting in procenten",
    "why": "Dat is de load-balancepercentage."
   }
  ]
 },
 {
  "id": 19,
  "t": "DHCP",
  "s": "De relatie staat op Communication Interrupted omdat DC02 niet bereikbaar is.",
  "q": "Wanneer zet je ze handmatig op Partner Down?",
  "a": "Alleen als je zeker weet dat DC02 niet actief leases uitdeelt en niet snel terugkomt",
  "aw": "Een foute beslissing kan adresconflicten veroorzaken.",
  "w": [
   {
    "o": "Meteen, om de relatie te herstellen",
    "why": "Te vroeg kan dubbele uitgifte veroorzaken."
   },
   {
    "o": "Telkens als de service even herstart",
    "why": "Een korte herstart lost zichzelf op."
   },
   {
    "o": "Nooit, het gebeurt automatisch",
    "why": "Partner Down is een bewuste beheerdersbeslissing."
   }
  ]
 },
 {
  "id": 20,
  "t": "DFS",
  "s": "Gebruikers openen \\\\demo.local\\Data\\Projecten, waarachter de folder targets \\\\FS01\\Projecten$ en \\\\FS02\\Projecten$ staan.",
  "q": "Wat doet DFS Namespace?",
  "a": "Het biedt één logisch pad aan zonder dat de gebruiker de fysieke server kent",
  "aw": "De namespace verwijst naar de folder targets. De kopie zelf regelt DFS Replication.",
  "w": [
   {
    "o": "Het kopieert bestanden tussen FS01 en FS02",
    "why": "Dat is DFS Replication."
   },
   {
    "o": "Het maakt een back-up van de share",
    "why": "DFS maakt geen back-up."
   },
   {
    "o": "Het versleutelt de bestanden onderweg",
    "why": "Dat is geen taak van DFS."
   }
  ]
 },
 {
  "id": 21,
  "t": "DFS",
  "s": "FS01 en FS02 delen D:\\Shares\\Projecten via DFS Replication. De namespace is niet ingesteld.",
  "q": "Wat is het gevolg voor de gebruiker?",
  "a": "De inhoud staat op beide servers, maar er is geen gezamenlijk pad",
  "aw": "DFS-R zonder DFS-N kopieert enkel; je blijft servergebonden paden gebruiken.",
  "w": [
   {
    "o": "Gebruikers zien één pad en ook failover",
    "why": "Dat vraagt DFS Namespace."
   },
   {
    "o": "De bestanden worden niet gekopieerd",
    "why": "DFS-R kopieert de inhoud wel."
   },
   {
    "o": "De bestanden worden versleuteld",
    "why": "Daar heeft DFS niets mee te maken."
   }
  ]
 },
 {
  "id": 22,
  "t": "Back-up",
  "s": "Op de gerepliceerde map \\\\demo.local\\Data\\Projecten versleutelt ransomware alle bestanden.",
  "q": "Wat gebeurt er?",
  "a": "De versleutelde bestanden worden naar de andere server gerepliceerd; een aparte back-up is nodig",
  "aw": "Replicatie kopieert wijzigingen, ook schadelijke.",
  "w": [
   {
    "o": "FS02 behoudt de gezonde versie",
    "why": "Replicatie synchroniseert de wijziging naar FS02."
   },
   {
    "o": "DFS Namespace herstelt de bestanden",
    "why": "De namespace is enkel een pad."
   },
   {
    "o": "De domain controller herstelt de map",
    "why": "Een domain controller is geen back-upsysteem."
   }
  ]
 },
 {
  "id": 23,
  "t": "DFS",
  "s": "Een student heeft verslag.docx open via \\\\demo.local\\Data\\Projecten. FS01 valt uit.",
  "q": "Wat gebeurt er?",
  "a": "De open sessie kan breken; een volgende toegang tot het DFS-pad kan naar FS02 gaan",
  "aw": "Een open SMB-sessie hangt aan één server. De namespace kan daarna naar het andere target verwijzen.",
  "w": [
   {
    "o": "Alles gaat naadloos verder, ook de open sessie",
    "why": "Een bestaande sessie kan niet altijd mee over."
   },
   {
    "o": "Het bestand verdwijnt van FS02",
    "why": "FS02 heeft een kopie door replicatie."
   },
   {
    "o": "De namespace is voorgoed onbruikbaar",
    "why": "De namespace verwijst naar het andere target."
   }
  ]
 },
 {
  "id": 24,
  "t": "DFS",
  "s": "Je wil na een uitval van FS01 testen of de bestandsdienst blijft werken voor gebruikers.",
  "q": "Welk pad test je?",
  "a": "\\\\demo.local\\Data\\Projecten",
  "aw": "Dat is het logische pad. Het bewijst dat de namespace naar een beschikbaar target verwijst.",
  "w": [
   {
    "o": "\\\\FS02\\Projecten$",
    "why": "Dat omzeilt de namespace en bewijst de failover niet."
   },
   {
    "o": "\\\\FS01\\Projecten$",
    "why": "Die server is uitgevallen."
   },
   {
    "o": "D:\\Shares\\Projecten op FS02",
    "why": "Dat is een lokaal pad, geen gebruikerstoegang."
   }
  ]
 },
 {
  "id": 25,
  "t": "Redundantie",
  "s": "Twee virtuele domain controllers draaien op dezelfde fysieke host.",
  "q": "Wat blijft een single point of failure?",
  "a": "De fysieke host: valt die uit, dan vallen beide domain controllers tegelijk uit",
  "aw": "Redundantie moet de volledige keten onderzoeken, niet enkel het aantal VM's.",
  "w": [
   {
    "o": "De domeinnaam",
    "why": "Een naam is geen fysiek onderdeel."
   },
   {
    "o": "Het wachtwoord van de beheerder",
    "why": "Dat is geen redundantiekwestie."
   },
   {
    "o": "Er is geen single point of failure",
    "why": "Beide VM's hangen aan dezelfde host."
   }
  ]
 },
 {
  "id": 26,
  "t": "Redundantie",
  "s": "Je test de storingen van de coaching.",
  "q": "Welke werkwijze is juist?",
  "a": "Eén storing tegelijk, met nulmeting, bewijs en herstel vóór de volgende",
  "aw": "Bij meerdere storingen weet je niet meer welke oorzaak bij welk gevolg hoort.",
  "w": [
   {
    "o": "Meerdere storingen tegelijk, om tijd te winnen",
    "why": "Dan kun je oorzaak en gevolg niet meer scheiden."
   },
   {
    "o": "Eerst repliceren forceren om fouten te verbergen",
    "why": "Dat verbergt het echte probleem."
   },
   {
    "o": "Enkel een gecachet antwoord als bewijs gebruiken",
    "why": "Een cache bewijst niets over de server."
   }
  ]
 },
 {
  "id": 27,
  "t": "DFS",
  "s": "Get-DfsrBacklog FS01 → FS02 toont 120 bestanden en de teller groeit. Op FS02 staat de service DFSR op Stopped.",
  "q": "Wat is de meest waarschijnlijke oorzaak en oplossing?",
  "a": "De replicatieservice op FS02 staat stil; Start-Service DFSR en daarna de backlog opnieuw controleren",
  "aw": "Een gestopte service verwerkt de wijzigingen niet.",
  "w": [
   {
    "o": "De namespace is stuk; verwijder de namespace",
    "why": "De backlog gaat over replicatie, niet over de namespace."
   },
   {
    "o": "DNS is stuk; herstart DC01",
    "why": "De situatie wijst op een stilstaande service."
   },
   {
    "o": "Forceer replicatie met repadmin",
    "why": "repadmin is voor AD; het verbergt de service-oorzaak."
   }
  ]
 },
 {
  "id": 28,
  "t": "Back-up",
  "s": "Een beheerder verwijdert per ongeluk de map Projecten. DFS Replication staat aan.",
  "q": "Wat is nodig om de gegevens terug te halen?",
  "a": "Een back-up, want de verwijdering wordt ook gerepliceerd",
  "aw": "Replicatie beschermt niet tegen verwijderen.",
  "w": [
   {
    "o": "Niets, FS02 heeft nog alle bestanden",
    "why": "De verwijdering wordt naar FS02 gerepliceerd."
   },
   {
    "o": "Een extra DHCP-server",
    "why": "DHCP heeft hier niets mee te maken."
   },
   {
    "o": "Een tweede domain controller",
    "why": "Een DC bevat geen bestanden van de share."
   }
  ]
 },
 {
  "id": 29,
  "t": "DNS",
  "s": "Een domeinclient gebruikt 8.8.8.8 als enige DNS-server. De domain controllers draaien en bereikbaar.",
  "q": "Wat gebeurt er bij het aanmelden?",
  "a": "De client vindt de domain controller niet, omdat 8.8.8.8 het domein demo.local niet kent",
  "aw": "Domeinclients zoeken DC's via SRV-records in interne DNS.",
  "w": [
   {
    "o": "Alles werkt, 8.8.8.8 kent alle namen",
    "why": "Publieke DNS kent het interne domein niet."
   },
   {
    "o": "De client gebruikt automatisch DC01",
    "why": "Hij gebruikt enkel wat ingesteld is."
   },
   {
    "o": "De aanmelding is sneller",
    "why": "Ze mislukt eerder."
   }
  ]
 },
 {
  "id": 30,
  "t": "Redundantie",
  "s": "De DHCP-scopeoptie router werd op DC01 aangepast. DC02 geeft nog de oude router mee.",
  "q": "Wat doe je?",
  "a": "Bewust repliceren met Invoke-DhcpServerv4FailoverReplication, vanaf de server met de juiste instellingen",
  "aw": "Scopewijzigingen worden niet altijd automatisch overgenomen; de bron bepaal je zelf.",
  "w": [
   {
    "o": "Niets, DHCP repliceert alles zelf onmiddellijk",
    "why": "Sommige wijzigingen moet je bewust repliceren."
   },
   {
    "o": "De relatie verwijderen en opnieuw maken",
    "why": "Dat is overdreven."
   },
   {
    "o": "De DHCP-service op DC02 uitschakelen",
    "why": "Dan verlies je de redundantie."
   }
  ]
 }
];