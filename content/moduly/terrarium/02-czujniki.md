# Klimat pod kontrolą

Internet rzeczy przydaje się do dwóch zadań: mierzy, gdy śpisz, i woła, gdy coś jest nie tak. Grzania samego w sobie mu nie oddawaj.

## Dwa niezależne tory

<schemat data-id="uklad">

</schemat>

Router się zawiesza, aplikacja się aktualizuje, producent wyłącza serwer. Dlatego lampą steruje **termostat, który działa bez internetu**. Czujniki tylko patrzą mu na ręce.

## Sprawdź reguły

<sterownik>

</sterownik>

## Co kupić

- **Dwa czujniki temperatury w sondzie** (DS18B20): pod lampą na wysokości pancerza i w chłodnym końcu.
- **Czujnik wilgotności** przy kryjówce. SHT40 myli się typowo o 1,8 punktu procentowego.
- **ESP32**, mały komputer z Wi-Fi, i darmowy **Home Assistant** na domowym komputerze.
- **Zwykły termometr z pamięcią minimum i maksimum**. Nim sprawdzasz czujniki.

Bez lutowania: gotowe czujniki Zigbee lub Bluetooth też łączą się z Home Assistant.

<details>
<summary>Gotowa konfiguracja czujników (ESPHome)</summary>

Adresy sond są przykładowe. Swoje zobaczysz w logu przy pierwszym uruchomieniu.

```yaml
esphome:
  name: terrarium
esp32:
  board: esp32dev
  framework:
    type: esp-idf
logger:
api:
  encryption:
    key: !secret api_key
ota:
  - platform: esphome
    password: !secret ota_password
wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password

i2c:
  sda: GPIO21
  scl: GPIO22
one_wire:
  - platform: gpio
    pin: GPIO4

sensor:
  - platform: dallas_temp
    address: 0x1c0000031edd2a28
    name: Pod lampą
    update_interval: 30s
  - platform: dallas_temp
    address: 0x2d0000031edd2b28
    name: Chłodny koniec
    update_interval: 30s
  - platform: sht4x
    temperature:
      name: Kryjówka temperatura
    humidity:
      name: Kryjówka wilgotność
    update_interval: 60s
```

</details>

<details>
<summary>Trzy alarmy na telefon (Home Assistant)</summary>

Zmień `notify.mobile_app_telefon` na nazwę swojego telefonu, a nazwy czujników na te, które pokaże Home Assistant. Progi są z tabeli w lekcji [Dom dla sawannowca](../lamparci-w-domu/01-dom.md).

```yaml
- alias: "Terrarium: za zimno"
  triggers:
    - trigger: numeric_state
      entity_id: sensor.terrarium_chlodny_koniec
      below: 22
      for: "00:10:00"
  actions:
    - action: notify.mobile_app_telefon
      data:
        title: Terrarium
        message: Chłodny koniec ma mniej niż 22°C.

- alias: "Terrarium: nie ma gdzie się schłodzić"
  triggers:
    - trigger: numeric_state
      entity_id: sensor.terrarium_chlodny_koniec
      above: 29
      for: "00:10:00"
  actions:
    - action: notify.mobile_app_telefon
      data:
        title: Terrarium
        message: Chłodny koniec ma ponad 29°C. Wyłącz lampę i przewietrz.

- alias: "Terrarium: czujnik milczy"
  triggers:
    - trigger: state
      entity_id:
        - sensor.terrarium_pod_lampa
        - sensor.terrarium_chlodny_koniec
        - sensor.terrarium_kryjowka_wilgotnosc
      to: "unavailable"
      for: "00:10:00"
  actions:
    - action: notify.mobile_app_telefon
      data:
        title: Terrarium
        message: Czujnik nie odpowiada od 10 minut. Sprawdź lampy.
```

</details>

## Wilgotność bez mokrej podłogi

Celuj w 40–60%, a u młodego żółwia w 55–60% przy kryjówce. Podnosisz ją wodą wlaną **w głąb** podłoża w chłodnym końcu i wilgotną kryjówką. Wierzch ma zostać suchy. Mgiełka co kilka minut z automatu daje zimne, mokre powietrze, a tego żółw lamparci nie znosi.

<margines>

**Prąd i woda.** Kable prowadź nad podłożem, z pętlą ociekową. Sprawdź moc gniazdka. Lampy mocuj na łańcuszku lub uchwycie, nie na samym klipsie. Gniazdo do terrarium powinno mieć wyłącznik różnicowoprądowy.

</margines>

<film data-id="czujniki">

</film>

<zadanie data-czas="tydzień">

Zapisuj przez tydzień najniższą temperaturę nocy i najwyższą dnia. Dopiero potem ustaw alarmy.

</zadanie>

<zrodla data-id="rvc zolwinfo tpg termostaty sht40 esphome ha">

</zrodla>

## Quiz (próg zaliczenia: 70%)

1. Co ma sterować lampą grzewczą?
   a) aplikacja w chmurze b) **termostat, który działa bez internetu** c) głośnik z asystentem
2. Czujnik nagle milczy. Co robi dobry system?
   a) nic b) grzeje na zapas c) **wysyła alarm**
3. Gdzie mierzyć temperaturę pod lampą?
   a) na szybie b) **na wysokości pancerza** c) przy suficie
4. Jak bezpiecznie podnieść wilgotność?
   a) **zwilżyć głębsze podłoże i kryjówkę** b) zalać całe dno c) obniżyć temperaturę
