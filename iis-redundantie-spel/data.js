window.DATA={
 "gloss": {
  "DNS": "Domain Name System: zet namen om naar IP-adressen",
  "IIS": "Internet Information Services: de webserver van Windows Server",
  "HTTP": "HyperText Transfer Protocol: webverkeer zonder versleuteling (poort 80)",
  "HTTPS": "HTTP Secure: HTTP met TLS-versleuteling (poort 443)",
  "TLS": "Transport Layer Security: versleutelt de verbinding en gebruikt een certificaat",
  "TCP": "Transmission Control Protocol: betrouwbaar verbindingsprotocol",
  "UDP": "User Datagram Protocol: snel verbindingsloos protocol",
  "DMZ": "Gedemilitariseerde zone: apart netwerk voor publieke diensten",
  "FQDN": "Fully Qualified Domain Name: volledige naam, bv. intranet.demo.local",
  "URL": "Uniform Resource Locator: webadres",
  "NTFS": "New Technology File System: bestandssysteem met toegangsrechten",
  "SMB": "Server Message Block: protocol voor bestandsshares (poort 445)",
  "DHCP": "Dynamic Host Configuration Protocol: deelt IP-instellingen uit",
  "DORA": "Discover, Offer, Request, Acknowledge: de vier DHCP-stappen",
  "MCLT": "Maximum Client Lead Time: begrenst hoe lang een partner een lease mag verlengen buiten afstemming",
  "DFS": "Distributed File System",
  "DFS-N": "DFS Namespace: één logisch pad naar mappen op meerdere servers",
  "DFS-R": "DFS Replication: synchroniseert mappen tussen servers",
  "AD DS": "Active Directory Domain Services: de directory van het domein",
  "AD": "Active Directory: de directory van het domein",
  "DC": "Domain controller: server met AD DS",
  "SPOF": "Single point of failure: één onderdeel waarvan alles afhangt",
  "LAN": "Local Area Network: intern netwerk",
  "WAN": "Wide Area Network: extern netwerk",
  "NAT": "Network Address Translation: vertaalt interne naar externe adressen",
  "VM": "Virtuele machine",
  "CA": "Certificate Authority: certificaatautoriteit die certificaten uitgeeft",
  "SRV": "Service record: DNS-record dat een dienst aanwijst (bv. een domain controller)",
  "SYSVOL": "Gedeelde map met domeinbeleid die tussen domain controllers repliceert",
  "DSRM": "Directory Services Restore Mode: herstelmodus van een domain controller",
  "IP": "Internet Protocol: adresseringsprotocol",
  "TTL": "Time To Live: hoe lang een DNS-antwoord bewaard mag worden",
  "GC": "Global Catalog: doorzoekbare kopie van alle objecten in het forest",
  "A-record": "DNS-record dat een naam koppelt aan een IPv4-adres",
  "OU": "Organizational Unit: container in AD",
  "DR": "Disaster recovery: herstel na een ernstige storing",
  "CP": "Checkpoint: momentopname (snapshot) van een VM",
  "ACL": "Access Control List: lijst met toegangsrechten",
  "RTR01": "Router (pfSense)"
 },
 "waarom": [
  {
   "dia": 5,
   "titel": "De keten van URL tot webpagina",
   "items": [
    "Waarom eerst DNS en dan pas de server? De client kent enkel de naam. Zonder IP-adres weet hij niet naar wie hij moet verbinden.",
    "Waarom is poort 80 of 443 nodig? Het IP-adres wijst de server aan, de poort wijst de dienst aan op die server."
   ]
  },
  {
   "dia": 6,
   "titel": "HTTP, HTTPS en statuscodes",
   "items": [
    "Waarom twee poorten? Poort 80 is de standaard voor onversleuteld HTTP, poort 443 voor HTTPS. De poort kiest dus tussen twee verschillende diensten."
   ]
  },
  {
   "dia": 7,
   "titel": "Onze labomgeving: drie zones, één router",
   "items": [
    "Waarom drie zones? Een webserver die vanaf buiten bereikbaar is, mag niet in hetzelfde netwerk staan als je domain controller. Zo blijft een inbraak beperkt.",
    "Waarom een DHCP-relay op pfSense? DHCP-aanvragen zijn broadcasts en blijven in het eigen netwerk. De relay stuurt ze door naar DC01 en DC02 in het servernetwerk."
   ]
  },
  {
   "dia": 8,
   "titel": "D1 · IIS installeren en bereikbaar maken",
   "items": [
    "Waarom een aparte server in de DMZ? Een publiek bereikbare dienst kan aangevallen worden. Staat hij naast je domain controller, dan staat de aanvaller meteen in het hart van je netwerk.",
    "Waarom niet alle role services installeren? Elk onderdeel is extra aanvalsoppervlak en extra onderhoud. Je installeert enkel wat de site nodig heeft.",
    "Waarom werkt localhost wel en de client niet? localhost blijft binnen de server zelf. De client moet nog door pfSense en de Windows Firewall."
   ]
  },
  {
   "dia": 9,
   "titel": "Welke onderdelen installeren we?",
   "items": [
    "Waarom geen FTP of WebDAV? Elk extra onderdeel kan lek zijn en moet bijgewerkt worden. Zonder reden installeer je het niet."
   ]
  },
  {
   "dia": 10,
   "titel": "D2 · Eigen website met eigen application pool",
   "items": [
    "Waarom een eigen application pool? Elke pool is een apart proces. Crasht of hangt één site, dan blijven de andere draaien.",
    "Waarom een eigen map onder C:\\Websites? Zo staan inhoud en rechten per site gescheiden en overzichtelijk, niet verspreid in C:\\inetpub.",
    "Waarom moet Default Web Site stoppen? Twee sites mogen niet dezelfde combinatie van IP, poort en hostnaam hebben; IIS start er dan maar één."
   ]
  },
  {
   "dia": 11,
   "titel": "De vier onderdelen van een website",
   "items": [
    "Waarom heeft een site een binding nodig? Zonder binding weet IIS niet bij welke aanvraag deze site hoort. Dan is de site niet bereikbaar."
   ]
  },
  {
   "dia": 13,
   "titel": "D3 · DNS-record en hostnaambinding",
   "items": [
    "Waarom geeft het IP-adres nu een fout? De site luistert enkel nog naar de hostnaam intranet.demo.local. De Host-header bij een IP-adres past bij geen enkele binding.",
    "Waarom ipconfig /flushdns of Clear-DnsClientCache? De client onthoudt antwoorden (ook “bestaat niet”). Zo ziet hij het nieuwe record meteen.",
    "Waarom maak je het record op DC01? DNS-records horen op de DNS-server. Een client of webserver kan geen record voor anderen publiceren."
   ]
  },
  {
   "dia": 14,
   "titel": "DNS kiest het adres, IIS kiest de site",
   "items": [
    "Waarom kan één IP-adres twee sites bedienen? De browser stuurt de hostnaam mee in de Host-header. IIS kiest op die naam de site."
   ]
  },
  {
   "dia": 15,
   "titel": "Firewall: denk vanuit de initiator",
   "items": [
    "Waarom enkel de IIS-server en niet de hele DMZ? Hoe nauwer de regel, hoe minder een fout of aanvaller kan. Minimale rechten.",
    "Waarom hoef je niet te blokkeren? Wat niet expliciet toegelaten is, valt onder de default deny."
   ]
  },
  {
   "dia": 16,
   "titel": "D4 · HTTPS: certificaat en HTTPS-binding",
   "items": [
    "Waarom is self-signed niet vertrouwd? Niemand behalve de server zelf heeft het certificaat ondertekend. Een interne of publieke CA wordt wel vertrouwd.",
    "Waarom moet de naam in het certificaat staan? Anders kan iedereen met een geldig certificaat voor een andere naam zich als jouw site voordoen."
   ]
  },
  {
   "dia": 17,
   "titel": "Wat controleert de browser bij HTTPS?",
   "items": [
    "Waarom niet altijd self-signed gebruiken? Elke client moet het certificaat dan handmatig vertrouwen. Een interne CA vertrouwen alle domeinclients automatisch."
   ]
  },
  {
   "dia": 21,
   "titel": "Waar zit het single point of failure?",
   "items": [
    "Waarom is één DC al een probleem? Zonder domain controller kan niemand nieuw aanmelden en vallen DNS en vaak DHCP mee weg."
   ]
  },
  {
   "dia": 22,
   "titel": "Vijf begrippen, vijf verschillende dingen",
   "items": [
    "Waarom is replicatie geen back-up? Een fout of verwijdering wordt mee gerepliceerd. Een back-up bewaart een eerdere, ongewijzigde toestand."
   ]
  },
  {
   "dia": 23,
   "titel": "Redundantie is geen back-up",
   "items": [
    "Waarom werkt dat bij verwijderen ook zo? Replicatie geeft elke wijziging door, ook een verwijdering."
   ]
  },
  {
   "dia": 24,
   "titel": "Elke dienst, een ander redundantiemodel",
   "items": [
    "Waarom geen master/slave? Dat model klopt niet voor AD (elke DC schrijft) of voor DHCP (twee gelijkwaardige partners)."
   ]
  },
  {
   "dia": 26,
   "titel": "D5 · AD DS en DNS: DC02 en multi-masterreplicatie",
   "items": [
    "Waarom geen master en slave? Bij AD mag elke beschrijfbare domain controller wijzigingen aannemen. Ze repliceren naar elkaar: dat heet multi-master.",
    "Waarom wachten tot de gebruiker verschijnt? Replicatie loopt niet onmiddellijk. De wijziging reist als melding naar de partner.",
    "Waarom DNS in Active Directory opslaan? Zo repliceert DNS mee met AD en heb je geen aparte zonekopieën te beheren."
   ]
  },
  {
   "dia": 27,
   "titel": "Waarom DNS bij redundantie hoort",
   "items": [
    "Waarom geen publieke DNS op een domeinclient? Publieke DNS kent demo.local niet. De client vindt dan geen domain controller en aanmelden faalt."
   ]
  },
  {
   "dia": 28,
   "titel": "D6 · DHCP-failover (load balance)",
   "items": [
    "Waarom blijft CL01 werken zonder DHCP-server? Een geldige lease blijft bruikbaar tot ze verloopt. Je merkt het pas bij vernieuwen of een nieuwe client.",
    "Waarom 50/50 en niet één server als reserve? Load balance gebruikt beide servers actief. Hot standby laat er één wachten; dat past bij een vaste partner op een andere locatie.",
    "Waarom zet je niet zomaar Partner Down? Beslis je verkeerd, dan delen beide servers hetzelfde adres uit en krijg je adresconflicten."
   ]
  },
  {
   "dia": 29,
   "titel": "DHCP-failover: modi en toestanden",
   "items": [
    "Waarom dwingt MCLT zo'n rem? Zo kunnen twee servers nooit tegelijk hetzelfde adres uitdelen zonder te weten wat de ander deed.",
    "Waarom Partner Down niet automatisch? Een server kan zelf niet weten of de partner dood is of enkel onbereikbaar."
   ]
  },
  {
   "dia": 30,
   "titel": "D7 · DFS Namespace en DFS Replication",
   "items": [
    "Waarom twee onderdelen (DFS-N en DFS-R)? Het ene geeft één pad zonder servernaam, het andere kopieert de inhoud. Elk lost een ander deel van het probleem op.",
    "Waarom breekt een open bestand toch? Een open sessie hangt aan één fysieke server. Valt die weg, dan wordt de sessie verbroken; een nieuwe toegang kan naar FS02 gaan.",
    "Waarom is DFS-R geen back-up? Een verwijdering of versleuteling wordt net zo goed gerepliceerd."
   ]
  },
  {
   "dia": 31,
   "titel": "DFS-N en DFS-R: twee onderdelen, één oplossing",
   "items": [
    "Waarom test je nooit rechtstreeks \\\\FS02? Je omzeilt dan precies wat je wil bewijzen: het logische pad."
   ]
  },
  {
   "dia": 33,
   "titel": "Storingstest: vijf stappen, telkens opnieuw",
   "items": [
    "Waarom bewijs aan de clientzijde én de serverzijde? De gebruiker merkt iets anders dan de beheerder ziet. Beide samen vormen het bewijs."
   ]
  },
  {
   "dia": 34,
   "titel": "D8 · Geïntegreerde storingstest: DNS op DC01 stopt",
   "items": [
    "Waarom zie je een korte vertraging? De client probeert eerst de eerste DNS-server en wacht op een time-out voor hij de tweede gebruikt.",
    "Waarom wis je eerst de DNS-cache? Een gecachet antwoord komt niet van een server en bewijst dus niets over de failover.",
    "Waarom maar één storing tegelijk? Anders weet je niet meer welke oorzaak bij welk gevolg hoort."
   ]
  },
  {
   "dia": 38,
   "titel": "Coaching: tijdsschema en statusmodel",
   "items": [
    "Waarom een status melden? Zo zie ik wie vastzit zonder dat je hand moet opsteken."
   ]
  },
  {
   "dia": 40,
   "titel": "Diagnoseladder: laag per laag",
   "items": [
    "Waarom van onder naar boven? Een fout lager in de keten maakt tests hoger onbetrouwbaar. Zoek dus eerst onderaan."
   ]
  },
  {
   "dia": 41,
   "titel": "Hardening en negatieve test",
   "items": [
    "Waarom ook een negatieve test? Alleen zien dat het werkt zegt niet of het ook beveiligd is.",
    "Waarom Request Filtering en Directory Browsing uit? Zo toon je geen mapinhoud en weiger je onnodige aanvragen."
   ]
  }
 ],
 "keten": [
  {
   "stap": "URL",
   "wat": "De gebruiker typt https://intranet.demo.local",
   "test": "Browser"
  },
  {
   "stap": "DNS",
   "wat": "De naam wordt omgezet naar 10.0.30.10",
   "test": "Resolve-DnsName intranet.demo.local"
  },
  {
   "stap": "Route en firewall",
   "wat": "pfSense laat verkeer van CLIENT naar WEB01 toe",
   "test": "pfSense-log (Pass/Block)"
  },
  {
   "stap": "TCP-poort",
   "wat": "Poort 443 van WEB01 staat open",
   "test": "Test-NetConnection 10.0.30.10 -Port 443"
  },
  {
   "stap": "IIS-binding",
   "wat": "IIS kiest de site op protocol, poort en hostnaam",
   "test": "Get-WebBinding"
  },
  {
   "stap": "HTTP-antwoord",
   "wat": "De site geeft een statuscode terug",
   "test": "Statuscode en IIS-log"
  }
 ],
 "stem": {
  "opties": [
   "DNS",
   "Firewall",
   "Binding",
   "Application pool",
   "Rechten"
  ],
  "items": [
   [
    "De naam intranet.demo.local geeft het adres van de oude server 10.0.30.99. De nieuwe server heeft 10.0.30.10.",
    0,
    "Het A-record wijst naar het verkeerde IP-adres. Dat is een DNS-fout."
   ],
   [
    "Test-NetConnection 10.0.30.10 -Port 80 geeft een time-out. De site draait lokaal op WEB01.",
    1,
    "Een time-out met een draaiende dienst wijst op stil geblokkeerd verkeer: firewall (pfSense of Windows Firewall)."
   ],
   [
    "DNS en poort 80 kloppen, maar bij intranet.demo.local verschijnt de verkeerde site.",
    2,
    "Welke site antwoordt wordt bepaald door de binding (hostnaam)."
   ],
   [
    "In IIS Manager staat IntranetPool op Stopped. De gebruiker krijgt 503.",
    3,
    "De pool verwerkt de aanvragen. Gestopt = 503."
   ],
   [
    "De site geeft 403 Forbidden bij index.html, terwijl alles lokaal werkt voor de beheerder.",
    4,
    "403 wijst op ontbrekende (NTFS-)rechten voor de aanvrager."
   ]
  ]
 },
 "koppel": {
  "opties": [
   "Extra domain controller",
   "AD-geïntegreerde DNS",
   "DHCP-failover",
   "DFS Namespace",
   "DFS Replication"
  ],
  "items": [
   [
    "Een client moet een IP-adres kunnen krijgen als één DHCP-server uitvalt.",
    2,
    "Twee DHCP-servers in een failoverrelatie."
   ],
   [
    "Gebruikers openen één pad zonder de servernaam te kennen.",
    3,
    "DFS Namespace biedt één logisch pad."
   ],
   [
    "Een bestand op FS01 moet ook op FS02 staan.",
    4,
    "DFS Replication synchroniseert de inhoud."
   ],
   [
    "Gebruikers moeten zich kunnen aanmelden als DC01 uitvalt.",
    0,
    "Een extra domain controller met multi-masterreplicatie."
   ],
   [
    "Een nieuw DNS-record moet op beide DNS-servers beschikbaar worden.",
    1,
    "AD-geïntegreerde zones repliceren via Active Directory."
   ]
  ]
 },
 "exit1": [
  5,
  2,
  3,
  6,
  1
 ],
 "fouten": [
  {
   "id": "F1",
   "ster": 1,
   "titel": "Typfout in de hostnaam van de binding",
   "breek": "Set-WebBinding -Name Intranet -BindingInformation \"*:80:intranet.demo.local\" -PropertyName HostHeader -Value intranet.demo.locl",
   "symptoom": "Resolve-DnsName klopt, poort 80 is open, maar http://intranet.demo.local geeft 404 Not Found (geen binding past bij de Host-header).",
   "laag": "Binding",
   "oplossing": "Get-WebBinding -Name Intranet tonen en de hostnaam corrigeren met Set-WebBinding."
  },
  {
   "id": "F2",
   "ster": 1,
   "titel": "Default Web Site draait weer met dezelfde binding",
   "breek": "Start-Website \"Default Web Site\"; Stop-Website Intranet",
   "symptoom": "De standaard IIS-pagina verschijnt in plaats van de eigen site.",
   "laag": "Binding / Dienst",
   "oplossing": "Get-Website: welke site is Started? Stop Default Web Site en start Intranet."
  },
  {
   "id": "F3",
   "ster": 1,
   "titel": "Startpagina heet index.html.txt",
   "breek": "Rename-Item C:\\Websites\\intranet\\index.html index.html.txt",
   "symptoom": "Site start, poort en DNS ok, maar 403 of 404 bij de hoofdpagina.",
   "laag": "Dienst / Rechten",
   "oplossing": "Get-ChildItem tonen; extensie herstellen; Default Document controleren."
  },
  {
   "id": "F4",
   "ster": 2,
   "titel": "A-record wijst naar een oud IP-adres",
   "breek": "Set-DnsServerResourceRecord (of verwijder en maak opnieuw) met IPv4 10.0.30.99",
   "symptoom": "Resolve-DnsName geeft 10.0.30.99; Test-NetConnection geeft time-out.",
   "laag": "DNS",
   "oplossing": "Resolve-DnsName vergelijken met het echte IP van WEB01; record corrigeren; Clear-DnsClientCache."
  },
  {
   "id": "F5",
   "ster": 2,
   "titel": "pfSense-regel staat op de verkeerde interface",
   "breek": "Verplaats de pass-regel van de clientinterface naar de DMZ-interface",
   "symptoom": "Test-NetConnection ... -Port 80 geeft time-out; de pfSense-firewalllog toont blokkades op de clientinterface.",
   "laag": "Poort / firewall",
   "oplossing": "Denk vanuit de initiator: de regel hoort op de clientinterface."
  },
  {
   "id": "F6",
   "ster": 2,
   "titel": "Application pool is gestopt",
   "breek": "Stop-WebAppPool IntranetPool",
   "symptoom": "Poort 80 en DNS ok, maar 503 Service Unavailable.",
   "laag": "Dienst",
   "oplossing": "Get-WebAppPoolState; Start-WebAppPool IntranetPool."
  },
  {
   "id": "F7",
   "ster": 2,
   "titel": "HTTPS-certificaat met verkeerde naam",
   "breek": "Maak een certificaat voor web.demo.local en bind het aan intranet.demo.local",
   "symptoom": "Poort 443 open maar de browser toont een naamwaarschuwing (naam komt niet overeen).",
   "laag": "TLS",
   "oplossing": "Certificaatdetails vergelijken met de FQDN; nieuw certificaat met de juiste DnsName."
  },
  {
   "id": "F8",
   "ster": 3,
   "titel": "Scopeoptie niet gerepliceerd naar de DHCP-partner",
   "breek": "Set-DhcpServerv4OptionValue -ComputerName DC01 -ScopeId 10.0.10.0 -Router 10.0.10.2",
   "symptoom": "Clients die bij DC02 een lease halen krijgen een andere gateway dan clients bij DC01.",
   "laag": "Dienst / replicatie",
   "oplossing": "Get-DhcpServerv4OptionValue op beide servers vergelijken; Invoke-DhcpServerv4FailoverReplication -ComputerName DC01 -ScopeId 10.0.10.0 (vanaf de juiste bron)."
  },
  {
   "id": "F9",
   "ster": 3,
   "titel": "DFS Replication-service staat uit op FS02",
   "breek": "Stop-Service DFSR  # op FS02",
   "symptoom": "Nieuwe bestanden komen niet op FS02 aan; backlog groeit.",
   "laag": "Replicatie",
   "oplossing": "Get-Service DFSR; Get-DfsrBacklog; eventlog DFS Replication; Start-Service DFSR."
  },
  {
   "id": "F10",
   "ster": 3,
   "titel": "Pool gestopt én firewallregel te breed",
   "breek": "Stop-WebAppPool IntranetPool + pass-regel client → any",
   "symptoom": "Site geeft 503; bij nazicht staat een any-any-regel naar de DMZ.",
   "laag": "Dienst + firewall",
   "oplossing": "Eerst de pool starten, dan de regel herstellen tot WEB01 80/443 en de negatieve test herhalen (445 moet falen)."
  }
 ],
 "ticket": [
  "Wat bleef werken tijdens jullie storing?",
  "Wat merkte de gebruiker?",
  "Welk single point of failure blijft er?",
  "Wat zou je volgende keer anders testen?"
 ],
 "ladder": [
  "IP",
  "DNS",
  "Poort",
  "TLS",
  "Binding",
  "Dienst",
  "Replicatie",
  "Rechten",
  "Logs"
 ],
 "status": [
  [
   "1",
   "Plannen",
   "Ik plan: adressen, namen, verwachtingen",
   "#919E2C"
  ],
  [
   "2",
   "Configureren",
   "Ik configureer",
   "#14B0E7"
  ],
  [
   "3",
   "Probleem",
   "Ik zit vast of iets werkt niet",
   "#A6090F"
  ],
  [
   "4",
   "Valideren",
   "Klaar, ik toon mijn bewijs",
   "#7C5EAC"
  ]
 ]
};